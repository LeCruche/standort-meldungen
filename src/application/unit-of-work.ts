/**
 * Unit of Work (Umsetzungsplan, Abschnitt 3, Grundsätze 2 und 5).
 *
 * - Jede fachliche Änderung läuft über einen Befehl, der hier in genau einer Transaktion ausgeführt wird.
 * - Jede Änderung erzeugt feldgenaue Historieneinträge mit einer gemeinsamen Aktion (GR-HIST-001).
 * - Der betroffene Vorgang wird mit `SELECT … FOR UPDATE` gesperrt; die erwartete Version schützt vor
 *   veralteten Formularen, die Anfragekennung vor doppelt abgeschickten Formularen.
 * - Ein abgelehnter Befehl rollt die Transaktion zurück und ändert nichts.
 * - Der Status ändert sich nur über `statusWechseln` mit einer Übergangs-ID (T-02 bis T-21).
 *
 * Schreibzugriffe auf fachliche Tabellen gibt es ausschließlich über diese Klasse.
 */
import { and, eq, sql } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';
import { anlageAenderungen, feldAenderungen, normiere, type FeldAenderung } from '../domain/historie';
import { ausgangVon, istAktiv, zielVon, type UebergangId } from '../domain/status';
import { ablehnung, erfolg, type Akteur, type Ergebnis, type Herkunft } from '../domain/typen';
import { zuJson, type UnsichererZeitpunkt } from '../domain/zeitpunkt';
import { aktion, anfrage, historieneintrag, referenzZaehler, vorgang } from '../infrastructure/db/schema';
import type { Transaktion } from '../infrastructure/db/verbindung';
import type { Kontext } from './kontext';

export type VorgangZeile = typeof vorgang.$inferSelect;

/** Felder, die außerhalb von Statuswechseln geändert werden dürfen. Status und Stammfelder gehören nicht dazu. */
export type VorgangAenderung = Partial<Pick<VorgangZeile, 'beschreibung' | 'themenbereichId' | 'verantwortlichId'>>;

export interface Protokolleintrag {
  readonly objektTyp: string;
  readonly objektId: string;
  readonly vorgangId?: string | null;
  readonly aenderungen: readonly FeldAenderung[];
  readonly ereignisart: string;
  readonly uebergangId?: UebergangId | 'T-01';
  readonly fachzeit?: UnsichererZeitpunkt;
  readonly korrekturVon?: string;
}

export interface Befehlsaufruf {
  readonly akteur: Akteur;
  /** Fachlicher Befehlsname, z. B. `VORGANG_ANLEGEN`; wird als Aktionstyp gespeichert. */
  readonly befehl: string;
  /** Kennung der Formularabsendung; eine Wiederholung liefert das gespeicherte Ergebnis. */
  readonly anfrageKennung?: string;
  readonly herkunft?: Herkunft;
}

/** Ergebnis eines Befehls. `wiederholt` kennzeichnet eine erneut gesendete Anfrage ohne erneute Ausführung. */
export type Befehlsergebnis<T> = Ergebnis<T> & { readonly wiederholt?: true };

class Abbruch extends Error {
  constructor(readonly ergebnis: Ergebnis<never>) {
    super(`Befehl abgelehnt: ${ergebnis.ok ? '' : ergebnis.grund}`);
  }
}

type TabelleMitId = PgTable & { id: AnyPgColumn };

export class UnitOfWork {
  private position = 0;
  private readonly geaenderteVorgaenge = new Set<string>();
  private readonly neueVorgaenge = new Set<string>();

  private aktionId: string | undefined;

  /**
   * Die Aktion entsteht erst mit dem ersten Historieneintrag, also nach den Sperren des Befehls.
   * So entspricht ihre Laufnummer der tatsächlichen Reihenfolge der Änderungen am Vorgang.
   */
  constructor(
    readonly tx: Transaktion,
    readonly akteur: Akteur,
    readonly zeit: Date,
    private readonly aktionAnlegen: () => Promise<string>,
  ) {}

  // ------------------------------------------------------------ Vorgang

  /**
   * Sperrt den Vorgang für die Dauer der Transaktion. Liefert NICHT_GEFUNDEN, wenn es ihn nicht gibt,
   * und VERALTET, wenn die erwartete Version nicht mehr stimmt. Rechte prüft der Befehl danach.
   */
  async vorgangSperren(id: string, erwarteteVersion?: number): Promise<Ergebnis<VorgangZeile>> {
    const [zeile] = await this.tx.select().from(vorgang).where(eq(vorgang.id, id)).for('update');
    if (!zeile) return ablehnung('NICHT_GEFUNDEN');
    if (erwarteteVersion !== undefined && zeile.version !== erwarteteVersion) return ablehnung('VERALTET');
    return erfolg(zeile);
  }

  /** Anlage eines Vorgangs im Status Offen (T-01). Die Zuständigkeit bestimmt der aufrufende Befehl. */
  async vorgangAnlegen(daten: {
    standortId: string;
    themenbereichId: string;
    verantwortlichId: string;
    beschreibung: string;
    fachzeit?: UnsichererZeitpunkt;
  }): Promise<VorgangZeile> {
    const referenz = await this.naechsteReferenz(daten.standortId);
    const [neu] = await this.tx
      .insert(vorgang)
      .values({
        referenz,
        standortId: daten.standortId,
        themenbereichId: daten.themenbereichId,
        verantwortlichId: daten.verantwortlichId,
        beschreibung: daten.beschreibung,
        status: 'OFFEN',
        angelegtAm: this.zeit,
      })
      .returning();
    const zeile = neu!;
    this.neueVorgaenge.add(zeile.id);
    await this.protokolliere({
      objektTyp: 'vorgang',
      objektId: zeile.id,
      vorgangId: zeile.id,
      aenderungen: anlageAenderungen(zeile, ['id', 'version', 'stornoAusgangsstatus']),
      ereignisart: 'ANGELEGT',
      uebergangId: 'T-01',
      ...(daten.fachzeit ? { fachzeit: daten.fachzeit } : {}),
    });
    return zeile;
  }

  /** Ändert Felder außer dem Status. Unveränderte Felder erzeugen keinen Historieneintrag. */
  async vorgangAendern(alt: VorgangZeile, aenderung: VorgangAenderung, ereignisart = 'GEAENDERT'): Promise<VorgangZeile> {
    const aenderungen = feldAenderungen(alt, aenderung);
    if (aenderungen.length === 0) return alt;
    const [neu] = await this.tx.update(vorgang).set(aenderung).where(eq(vorgang.id, alt.id)).returning();
    await this.protokolliere({ objektTyp: 'vorgang', objektId: alt.id, vorgangId: alt.id, aenderungen, ereignisart });
    return neu!;
  }

  /**
   * Einziger Weg für Statusänderungen. Prüft, dass der aktuelle Status dem Ausgang des Übergangs entspricht.
   * Bei Stornierung wird der Ausgangsstatus gespeichert, bei Wiederöffnung wieder entfernt (GR-REP-018, GR-REP-022).
   * Fachliche Wächter (Freigabe, Nachweise, Obergrenze) prüft der aufrufende Befehl vorher.
   */
  async statusWechseln(
    alt: VorgangZeile,
    uebergang: UebergangId,
    optionen: { fachzeit?: UnsichererZeitpunkt } = {},
  ): Promise<Ergebnis<VorgangZeile>> {
    if (alt.status !== ausgangVon(uebergang)) return ablehnung('UNGUELTIGER_UEBERGANG');
    const ziel = zielVon(uebergang);
    let stornoAusgangsstatus: string | null = null;
    if (ziel === 'STORNIERT') {
      if (!istAktiv(alt.status as never)) return ablehnung('UNGUELTIGER_UEBERGANG');
      stornoAusgangsstatus = alt.status;
    }
    const aenderung = { status: ziel, stornoAusgangsstatus };
    const [neu] = await this.tx.update(vorgang).set(aenderung).where(eq(vorgang.id, alt.id)).returning();
    await this.protokolliere({
      objektTyp: 'vorgang',
      objektId: alt.id,
      vorgangId: alt.id,
      aenderungen: feldAenderungen(alt, aenderung),
      ereignisart: 'STATUSWECHSEL',
      uebergangId: uebergang,
      ...(optionen.fachzeit ? { fachzeit: optionen.fachzeit } : {}),
    });
    return erfolg(neu!);
  }

  // ------------------------------------------------------------ Allgemeine Objekte späterer Phasen

  /** Legt eine Zeile an und protokolliert alle gesetzten Felder. Die Tabelle braucht eine Spalte `id`. */
  async einfuegen<T extends TabelleMitId>(
    tabelle: T,
    objektTyp: string,
    werte: T['$inferInsert'],
    optionen: { vorgangId: string | null; ereignisart?: string; fachzeit?: UnsichererZeitpunkt },
  ): Promise<T['$inferSelect']> {
    const zeilen = (await this.tx.insert(tabelle).values(werte as never).returning()) as T['$inferSelect'][];
    const zeile = zeilen[0] as Record<string, unknown>;
    await this.protokolliere({
      objektTyp,
      objektId: String(zeile.id),
      vorgangId: optionen.vorgangId,
      aenderungen: anlageAenderungen(zeile, ['id']),
      ereignisart: optionen.ereignisart ?? 'ANGELEGT',
      ...(optionen.fachzeit ? { fachzeit: optionen.fachzeit } : {}),
    });
    return zeile as T['$inferSelect'];
  }

  /** Ändert eine Zeile und protokolliert nur tatsächlich geänderte Felder. */
  async aktualisieren<T extends TabelleMitId>(
    tabelle: T,
    objektTyp: string,
    alt: T['$inferSelect'] & { id: unknown },
    aenderung: Partial<T['$inferInsert']>,
    optionen: { vorgangId: string | null; ereignisart?: string; fachzeit?: UnsichererZeitpunkt; korrekturVon?: string },
  ): Promise<T['$inferSelect']> {
    const aenderungen = feldAenderungen(alt as Record<string, unknown>, aenderung as Record<string, unknown>);
    if (aenderungen.length === 0) return alt;
    const zeilen = (await this.tx
      .update(tabelle)
      .set(aenderung as never)
      .where(eq(tabelle.id, alt.id))
      .returning()) as T['$inferSelect'][];
    await this.protokolliere({
      objektTyp,
      objektId: String(alt.id),
      vorgangId: optionen.vorgangId,
      aenderungen,
      ereignisart: optionen.ereignisart ?? 'GEAENDERT',
      ...(optionen.fachzeit ? { fachzeit: optionen.fachzeit } : {}),
      ...(optionen.korrekturVon ? { korrekturVon: optionen.korrekturVon } : {}),
    });
    return zeilen[0]!;
  }

  // ------------------------------------------------------------ Historie

  /**
   * Schreibt Historieneinträge zur laufenden Aktion. Ohne Feldänderung entsteht ein Ereigniseintrag
   * ohne Feld (z. B. „Klärungsfall übernommen“ mit Bezug, aber ohne Wertänderung).
   */
  async protokolliere(eintrag: Protokolleintrag): Promise<void> {
    this.aktionId ??= await this.aktionAnlegen();
    const basis = {
      aktionId: this.aktionId,
      objektTyp: eintrag.objektTyp,
      objektId: eintrag.objektId,
      vorgangId: eintrag.vorgangId ?? null,
      ereignisart: eintrag.ereignisart,
      uebergangId: eintrag.uebergangId ?? null,
      fachzeit: eintrag.fachzeit ? normiere(zuJson(eintrag.fachzeit)) : null,
      korrekturVon: eintrag.korrekturVon ?? null,
    };
    const zeilen =
      eintrag.aenderungen.length > 0
        ? eintrag.aenderungen.map((a) => ({ ...basis, position: this.position++, feld: a.feld, alterWert: a.alt, neuerWert: a.neu }))
        : [{ ...basis, position: this.position++, feld: null, alterWert: null, neuerWert: null }];
    await this.tx.insert(historieneintrag).values(zeilen);
    if (eintrag.vorgangId) this.geaenderteVorgaenge.add(eintrag.vorgangId);
  }

  /** Erhöht die Version jedes geänderten, bereits bestehenden Vorgangs genau einmal je Befehl. */
  async abschliessen(): Promise<void> {
    for (const id of this.geaenderteVorgaenge) {
      if (this.neueVorgaenge.has(id)) continue;
      await this.tx.update(vorgang).set({ version: sql`${vorgang.version} + 1` }).where(eq(vorgang.id, id));
    }
  }

  private async naechsteReferenz(standortId: string): Promise<string> {
    const [z] = await this.tx
      .update(referenzZaehler)
      .set({ letzteNummer: sql`${referenzZaehler.letzteNummer} + 1` })
      .where(eq(referenzZaehler.standortId, standortId))
      .returning();
    if (!z) throw new Error(`Kein Referenzzähler für Standort ${standortId}`);
    return `D-${standortId}-${String(z.letzteNummer).padStart(2, '0')}`;
  }
}

/**
 * Führt einen Befehl aus. Der Befehl liefert ein `Ergebnis`; bei Ablehnung wird alles zurückgerollt.
 * Rückgabewerte müssen JSON-fähig sein, weil sie für Wiederholungen derselben Anfrage gespeichert werden.
 */
export async function befehlAusfuehren<T>(
  kontext: Kontext,
  aufruf: Befehlsaufruf,
  arbeit: (uow: UnitOfWork) => Promise<Ergebnis<T>>,
): Promise<Befehlsergebnis<T>> {
  const zeit = await kontext.uhr.jetzt();
  try {
    return await kontext.db.transaction(async (tx) => {
      if (aufruf.anfrageKennung) {
        const neu = await tx
          .insert(anfrage)
          .values({ kennung: aufruf.anfrageKennung, personId: aufruf.akteur.personId, befehl: aufruf.befehl, erstelltAm: zeit })
          .onConflictDoNothing()
          .returning();
        if (neu.length === 0) {
          const [bisher] = await tx
            .select()
            .from(anfrage)
            .where(and(eq(anfrage.kennung, aufruf.anfrageKennung), eq(anfrage.personId, aufruf.akteur.personId)));
          if (!bisher || bisher.befehl !== aufruf.befehl || bisher.ergebnis === null) {
            throw new Abbruch(ablehnung('KEINE_BERECHTIGUNG', 'Anfragekennung gehört zu einer anderen Aktion.'));
          }
          return { ...(bisher.ergebnis as Ergebnis<T>), wiederholt: true as const };
        }
      }

      const uow = new UnitOfWork(tx, aufruf.akteur, zeit, async () => {
        const [a] = await tx
          .insert(aktion)
          .values({
            typ: aufruf.befehl,
            personId: aufruf.akteur.personId,
            rolle: aufruf.akteur.rolle,
            herkunft: aufruf.herkunft ?? 'MANUELL',
            erfasstAm: zeit,
            anfrageKennung: aufruf.anfrageKennung ?? null,
          })
          .returning({ id: aktion.id });
        return a!.id;
      });
      const ergebnis = await arbeit(uow);
      if (!ergebnis.ok) throw new Abbruch(ergebnis);
      await uow.abschliessen();

      if (aufruf.anfrageKennung) {
        await tx.update(anfrage).set({ ergebnis: normiere(ergebnis) }).where(eq(anfrage.kennung, aufruf.anfrageKennung));
      }
      return ergebnis;
    });
  } catch (fehler) {
    if (fehler instanceof Abbruch) return fehler.ergebnis;
    throw fehler;
  }
}
