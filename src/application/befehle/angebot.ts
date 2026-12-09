/** Befehle zu Angeboten (GR-REP-003, GR-REP-009, TK-01, T-03). */
import { and, count, eq } from 'drizzle-orm';
import {
  ablehnungPruefen,
  angebotErfassbar,
  angebotsdatenPruefen,
  bewertungPruefen,
  BEWERTUNGEN,
  type Angebotsdaten,
  type Angebotsherkunft,
  type Bewertung,
} from '../../domain/angebot';
import { ablehnung, erfolg, type Akteur, type Ergebnis } from '../../domain/typen';
import { angebot, reparaturschritt } from '../../infrastructure/db/schema';
import type { Kontext } from '../kontext';
import { befehlAusfuehren, type Befehlsergebnis, type UnitOfWork } from '../unit-of-work';
import { aktuellerSchritt, operativSperren, type Absendung } from './gemeinsam';

type AngebotZeile = typeof angebot.$inferSelect;

const kennung = (a: Absendung) => (a.anfrageKennung ? { anfrageKennung: a.anfrageKennung } : {});

export interface ErfasstesAngebot {
  readonly id: string;
  readonly referenz: string;
  readonly schrittNummer: number;
  readonly status: string;
}

/**
 * Legt ein Angebot für einen Schritt an (Standard: aktueller Schritt), manuell oder aus dem Postfach (GR-REP-009).
 * Das Angebot startet „Ungeprüft“; der Eingang wird als fachlicher Zeitpunkt protokolliert. Aus Neu wechselt der
 * Vorgang zu Angebote einholen (T-03).
 */
export async function angebotErfassen(
  kontext: Kontext,
  akteur: Akteur,
  eingabe: { vorgangId: string; schrittNummer?: number; referenz?: string; herkunft?: Angebotsherkunft } & Partial<Angebotsdaten> &
    Absendung,
): Promise<Befehlsergebnis<ErfasstesAngebot>> {
  return befehlAusfuehren(kontext, { akteur, befehl: 'ANGEBOT_ERFASSEN', ...kennung(eingabe) }, async (uow) => {
    const gesperrt = await operativSperren(uow, eingabe.vorgangId, eingabe.version);
    if (!gesperrt.ok) return gesperrt;
    let v = gesperrt.wert;
    if (!angebotErfassbar(v.status as never)) return ablehnung('IM_STATUS_NICHT_MOEGLICH');

    const schritt =
      eingabe.schrittNummer === undefined
        ? await aktuellerSchritt(uow, v.id)
        : (
            await uow.tx
              .select()
              .from(reparaturschritt)
              .where(and(eq(reparaturschritt.vorgangId, v.id), eq(reparaturschritt.nummer, eingabe.schrittNummer)))
          )[0];
    if (!schritt) return ablehnung('SCHRITT_UNBEKANNT');

    const daten = angebotsdatenPruefen(eingabe, uow.zeit);
    if (!daten.ok) return daten;

    const referenz = eingabe.referenz?.trim() || (await naechsteAngebotsreferenz(uow, v.id));
    const [vergeben] = await uow.tx
      .select({ id: angebot.id })
      .from(angebot)
      .where(and(eq(angebot.vorgangId, v.id), eq(angebot.referenz, referenz)));
    if (vergeben) return ablehnung('UNGUELTIGE_EINGABE', `Angebotsreferenz ${referenz} ist bereits vergeben`);

    const neu = await uow.einfuegen(
      angebot,
      'angebot',
      {
        vorgangId: v.id,
        schrittId: schritt.id,
        referenz,
        anbieter: daten.wert.anbieter,
        anbieterMail: daten.wert.anbieterMail,
        leistungsumfang: daten.wert.leistungsumfang,
        betragCent: daten.wert.betrag,
        herkunft: eingabe.herkunft ?? 'MANUELL',
        eingangAm: daten.wert.eingangAm,
        erfasstAm: uow.zeit,
        bewertung: 'UNGEPRUEFT',
      },
      { vorgangId: v.id, fachzeit: daten.wert.eingangAm },
    );
    if (v.status === 'NEU') {
      const gewechselt = await uow.statusWechseln(v, 'T-03');
      if (!gewechselt.ok) return gewechselt;
      v = gewechselt.wert;
    }
    return erfolg({ id: neu.id, referenz, schrittNummer: schritt.nummer, status: v.status });
  });
}

/** Bewertet ein Angebot des aktuellen Schritts als Ungeprüft, Geeignet oder Ungeeignet (GR-REP-003). */
export async function angebotBewerten(
  kontext: Kontext,
  akteur: Akteur,
  eingabe: { angebotId: string; bewertung: Bewertung } & Absendung,
): Promise<Befehlsergebnis<{ bewertung: Bewertung }>> {
  return befehlAusfuehren(kontext, { akteur, befehl: 'ANGEBOT_BEWERTEN', ...kennung(eingabe) }, async (uow) => {
    if (!(BEWERTUNGEN as readonly string[]).includes(eingabe.bewertung)) return ablehnung('UNGUELTIGE_EINGABE', 'Bewertung');
    const lage = await angebotsLage(uow, eingabe.angebotId, eingabe.version);
    if (!lage.ok) return lage;
    const geprueft = bewertungPruefen(lage.wert.bewertungslage);
    if (!geprueft.ok) return geprueft;
    await uow.aktualisieren(angebot, 'angebot', lage.wert.angebot, { bewertung: eingabe.bewertung }, {
      vorgangId: lage.wert.angebot.vorgangId,
      ereignisart: 'BEWERTET',
    });
    return erfolg({ bewertung: eingabe.bewertung });
  });
}

/** Lehnt ein als ungeeignet bewertetes Angebot mit Begründung ab (GR-REP-003). */
export async function angebotAblehnen(
  kontext: Kontext,
  akteur: Akteur,
  eingabe: { angebotId: string; grund: string } & Absendung,
): Promise<Befehlsergebnis<{ abgelehnt: true }>> {
  return befehlAusfuehren(kontext, { akteur, befehl: 'ANGEBOT_ABLEHNEN', ...kennung(eingabe) }, async (uow) => {
    const lage = await angebotsLage(uow, eingabe.angebotId, eingabe.version);
    if (!lage.ok) return lage;
    const { angebot: a, bewertungslage } = lage.wert;
    const geprueft = ablehnungPruefen({ ...bewertungslage, bewertung: a.bewertung as Bewertung, grund: eingabe.grund ?? '' });
    if (!geprueft.ok) return geprueft;
    await uow.aktualisieren(angebot, 'angebot', a, { abgelehnt: true, ablehnungsgrund: eingabe.grund.trim() }, {
      vorgangId: a.vorgangId,
      ereignisart: 'ABGELEHNT',
    });
    return erfolg({ abgelehnt: true as const });
  });
}

/** Lädt Angebot und gesperrten Vorgang mit Rechteprüfung und die Fakten für die Bewertungsregeln. */
async function angebotsLage(uow: UnitOfWork, angebotId: string, version: number | undefined) {
  const [a] = await uow.tx.select().from(angebot).where(eq(angebot.id, angebotId));
  if (!a) return ablehnung('NICHT_GEFUNDEN');
  const gesperrt = await operativSperren(uow, a.vorgangId, version);
  if (!gesperrt.ok) return gesperrt;
  const aktuell = await aktuellerSchritt(uow, a.vorgangId);
  const ergebnis: Ergebnis<{ angebot: AngebotZeile; bewertungslage: Parameters<typeof bewertungPruefen>[0] }> = erfolg({
    angebot: a,
    bewertungslage: {
      status: gesperrt.wert.status as never,
      istAktuellerSchritt: aktuell.id === a.schrittId,
      // Feste Auswahl (P2) und Auftrag (P3) sperren den Schritt; beides gibt es ab diesen Phasen.
      schrittGesperrt: false,
      abgelehnt: a.abgelehnt,
    },
  });
  return ergebnis;
}

async function naechsteAngebotsreferenz(uow: UnitOfWork, vorgangId: string): Promise<string> {
  const [z] = await uow.tx.select({ n: count() }).from(angebot).where(eq(angebot.vorgangId, vorgangId));
  let n = (z?.n ?? 0) + 1;
  for (;;) {
    const kandidat = `A-${n}`;
    const [belegt] = await uow.tx
      .select({ id: angebot.id })
      .from(angebot)
      .where(and(eq(angebot.vorgangId, vorgangId), eq(angebot.referenz, kandidat)));
    if (!belegt) return kandidat;
    n++;
  }
}
