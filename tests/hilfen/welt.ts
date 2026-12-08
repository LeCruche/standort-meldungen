/**
 * Testwelt: eigene Datenbank, feste Uhr, Demo-Personen als Akteure.
 * Grundlage für Anwendungs-, Invarianten- und Szenariotests.
 */
import { asc, eq } from 'drizzle-orm';
import type { Kontext } from '../../src/application/kontext';
import { akteurAufloesen } from '../../src/application/abfragen/organisation';
import type { Akteur } from '../../src/domain/typen';
import { aktion, historieneintrag, vorgang } from '../../src/infrastructure/db/schema';
import { PERSONEN } from '../../src/infrastructure/demo/stammdaten';
import { FesteUhr } from '../../src/infrastructure/uhr';
import { testDatenbank, type TestDatenbank } from './datenbank';

/** Standardzeit der Szenarien: 02.11.2026, 08:00 in Wien. */
export const STARTZEIT = new Date('2026-11-02T07:00:00Z');

export type Vorname = 'Clara' | 'Anna' | 'David' | 'Lea' | 'Markus' | 'Eva' | 'Nora';

export interface Welt extends Kontext {
  readonly uhr: FesteUhr;
  /** Akteur zu einem Demo-Vornamen, z. B. `person('Anna')`. */
  person(vorname: Vorname): Promise<Akteur>;
  /** Historie eines Vorgangs in Schreibreihenfolge, ohne Rechteprüfung (nur für Tests). */
  historie(vorgangId: string): Promise<(typeof historieneintrag.$inferSelect & { aktion: typeof aktion.$inferSelect })[]>;
  /** Alle Übergangs-IDs, die in dieser Welt bisher geschrieben wurden. */
  durchlaufeneUebergaenge(): Promise<string[]>;
  vorgangLesen(id: string): Promise<typeof vorgang.$inferSelect | undefined>;
  beenden(): Promise<void>;
}

export async function weltErzeugen(startzeit: Date = STARTZEIT): Promise<Welt> {
  const tdb: TestDatenbank = await testDatenbank();
  const { db } = tdb;
  const uhr = new FesteUhr(startzeit);
  const kontext: Kontext = { db, uhr };

  return {
    db,
    uhr,
    async person(vorname) {
      const p = PERSONEN.find((x) => x.anzeigename.startsWith(`${vorname} `));
      const akteur = p && (await akteurAufloesen(kontext, p.id));
      if (!akteur) throw new Error(`Unbekannte Demo-Person: ${vorname}`);
      return akteur;
    },
    async historie(vorgangId) {
      const zeilen = await db
        .select()
        .from(historieneintrag)
        .innerJoin(aktion, eq(aktion.id, historieneintrag.aktionId))
        .where(eq(historieneintrag.vorgangId, vorgangId))
        .orderBy(asc(aktion.erfasstAm), asc(historieneintrag.aktionId), asc(historieneintrag.position));
      return zeilen.map((z) => ({ ...z.historieneintrag, aktion: z.aktion }));
    },
    async durchlaufeneUebergaenge() {
      const zeilen = await db
        .selectDistinct({ id: historieneintrag.uebergangId })
        .from(historieneintrag)
        .orderBy(asc(historieneintrag.uebergangId));
      return zeilen.map((z) => z.id).filter((id): id is string => id !== null);
    },
    async vorgangLesen(id) {
      const [v] = await db.select().from(vorgang).where(eq(vorgang.id, id));
      return v;
    },
    beenden: () => tdb.entfernen(),
  };
}
