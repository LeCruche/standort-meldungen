import 'dotenv/config';
import { erzeugeDatenbank, migriere } from '../src/infrastructure/db/verbindung';
import { demoZuruecksetzen } from '../src/infrastructure/demo/seed';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL ist nicht gesetzt (siehe .env.example)');
const db = erzeugeDatenbank(url);
await migriere(db);
await db.transaction(async (tx) => demoZuruecksetzen(tx));
await db.$client.end();
console.log('Demo auf Seed-Zustand zurückgesetzt.');
