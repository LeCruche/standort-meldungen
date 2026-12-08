/**
 * Setzt die E2E-Datenbank auf den Seed-Zustand. Läuft im Startbefehl des Testservers,
 * weil Playwright den Server vor einem globalSetup startet.
 */
import { erzeugeDatenbank, migriere } from '../../src/infrastructure/db/verbindung';
import { demoZuruecksetzen } from '../../src/infrastructure/demo/seed';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL fehlt');
const db = erzeugeDatenbank(url);
try {
  await migriere(db);
  await db.transaction((tx) => demoZuruecksetzen(tx));
} finally {
  await db.$client.end();
}
