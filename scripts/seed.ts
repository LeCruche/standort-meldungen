import 'dotenv/config';
import { erzeugeDatenbank } from '../src/infrastructure/db/verbindung';
import { stammdatenAnlegen } from '../src/infrastructure/demo/seed';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL ist nicht gesetzt (siehe .env.example)');
const db = erzeugeDatenbank(url);
await stammdatenAnlegen(db);
await db.$client.end();
console.log('Stammdaten angelegt.');
