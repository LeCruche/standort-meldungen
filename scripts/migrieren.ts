import 'dotenv/config';
import { erzeugeDatenbank, migriere } from '../src/infrastructure/db/verbindung';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL ist nicht gesetzt (siehe .env.example)');
const db = erzeugeDatenbank(url);
await migriere(db);
await db.$client.end();
console.log('Migrationen ausgeführt.');
