/** Befehle zum Vorgang (GR-REP-001, GR-ORG-002, T-01, T-03). */
import { angeboteAnforderbar } from '../../domain/angebot';
import { ablehnung, erfolg, type Akteur } from '../../domain/typen';
import { anlagePruefen, type Anlagedaten } from '../../domain/vorgang';
import { reparaturschritt } from '../../infrastructure/db/schema';
import { zustaendigkeitsmatrix } from '../abfragen/organisation';
import type { Kontext } from '../kontext';
import { befehlAusfuehren, type Befehlsergebnis } from '../unit-of-work';
import { aktuellerSchritt, operativSperren, type Absendung } from './gemeinsam';

export interface AngelegterVorgang {
  readonly id: string;
  readonly referenz: string;
}

/**
 * Manuelle Anlage in Offen (T-01). Die Zuständigkeit bestimmt die Matrix; anlegen darf nur die zuständige
 * Verantwortliche. Mit der Anlage entsteht Schritt 1 mit der Vorgangsbeschreibung als Leistungsbeschreibung.
 */
export async function vorgangAnlegen(
  kontext: Kontext,
  akteur: Akteur,
  daten: Partial<Anlagedaten>,
  absendung: Absendung = {},
): Promise<Befehlsergebnis<AngelegterVorgang>> {
  const geprueft = anlagePruefen(akteur, await zustaendigkeitsmatrix(kontext), daten);
  if (!geprueft.ok) return geprueft;
  return befehlAusfuehren(
    kontext,
    { akteur, befehl: 'VORGANG_ANLEGEN', ...(absendung.anfrageKennung ? { anfrageKennung: absendung.anfrageKennung } : {}) },
    async (uow) => {
      const v = await uow.vorgangAnlegen(geprueft.wert);
      await uow.einfuegen(
        reparaturschritt,
        'reparaturschritt',
        { vorgangId: v.id, nummer: 1, leistungsbeschreibung: v.beschreibung, angelegtAm: uow.zeit },
        { vorgangId: v.id },
      );
      return erfolg({ id: v.id, referenz: v.referenz });
    },
  );
}

/**
 * Angebote anfordern: dokumentiert die Einholung außerhalb der Plattform (GR-REP-009).
 * Aus Offen wechselt der Vorgang zu Angebote offen (T-03), in Angebote offen bleibt der Status.
 */
export async function angeboteAnfordern(
  kontext: Kontext,
  akteur: Akteur,
  eingabe: { vorgangId: string; hinweis?: string } & Absendung,
): Promise<Befehlsergebnis<{ status: string }>> {
  return befehlAusfuehren(
    kontext,
    { akteur, befehl: 'ANGEBOTE_ANFORDERN', ...(eingabe.anfrageKennung ? { anfrageKennung: eingabe.anfrageKennung } : {}) },
    async (uow) => {
      const gesperrt = await operativSperren(uow, eingabe.vorgangId, eingabe.version);
      if (!gesperrt.ok) return gesperrt;
      let v = gesperrt.wert;
      if (!angeboteAnforderbar(v.status as never)) return ablehnung('IM_STATUS_NICHT_MOEGLICH');
      const schritt = await aktuellerSchritt(uow, v.id);
      await uow.protokolliere({
        objektTyp: 'reparaturschritt',
        objektId: schritt.id,
        vorgangId: v.id,
        aenderungen: [{ feld: 'angebotsanfrage', alt: null, neu: eingabe.hinweis?.trim() || 'Angebote angefordert' }],
        ereignisart: 'ANGEBOTE_ANGEFORDERT',
      });
      if (v.status === 'OFFEN') {
        const gewechselt = await uow.statusWechseln(v, 'T-03');
        if (!gewechselt.ok) return gewechselt;
        v = gewechselt.wert;
      }
      return erfolg({ status: v.status });
    },
  );
}
