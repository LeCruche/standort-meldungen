import { sql } from 'drizzle-orm';
import type { DbOderTx } from '../db/verbindung';
import { person, referenzZaehler, standort, themenbereich, zustaendigkeit } from '../db/schema';
import { PERSONEN, STANDORTE, THEMENBEREICHE, ZUSTAENDIGKEITEN } from './stammdaten';

/**
 * Legt die Stammdaten an. Idempotent: bestehende Zeilen bleiben unverändert.
 * Vorführvorgänge entstehen später über Befehle (Szenario-Builder), nicht als Roh-Inserts.
 */
export async function stammdatenAnlegen(db: DbOderTx): Promise<void> {
  await db.insert(standort).values([...STANDORTE]).onConflictDoNothing();
  await db.insert(themenbereich).values([...THEMENBEREICHE]).onConflictDoNothing();
  await db.insert(person).values([...PERSONEN]).onConflictDoNothing();
  await db.insert(zustaendigkeit).values([...ZUSTAENDIGKEITEN]).onConflictDoNothing();
  await db
    .insert(referenzZaehler)
    .values(STANDORTE.map((s) => ({ standortId: s.id, letzteNummer: 0 })))
    .onConflictDoNothing();
}

/** Leert alle fachlichen Daten und stellt den Seed-Zustand her (Demo-Reset, Plan 9). */
export async function demoZuruecksetzen(db: DbOderTx): Promise<void> {
  // Alle Tabellen außer den Stammdaten leeren; neue Tabellen späterer Phasen sind automatisch erfasst.
  // TRUNCATE löst keine Zeilentrigger aus; die Historie bleibt im laufenden Betrieb unveränderlich.
  const ergebnis = await db.execute<{ tabelle: string }>(sql`
    SELECT quote_ident(tablename) AS tabelle FROM pg_tables
    WHERE schemaname = 'public' AND tablename NOT IN ('standort', 'themenbereich', 'person', 'zustaendigkeit')`);
  const tabellen = ergebnis.rows.map((r) => r.tabelle).join(', ');
  if (tabellen) await db.execute(sql.raw(`TRUNCATE ${tabellen} RESTART IDENTITY CASCADE`));
  await stammdatenAnlegen(db);
}
