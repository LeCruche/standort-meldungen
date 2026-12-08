import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import path from 'node:path';
import { Pool } from 'pg';
import * as schema from './schema';

export type Datenbank = NodePgDatabase<typeof schema> & { $client: Pool };
/** Transaktion oder Datenbank: beide bieten dieselbe Abfrage-API. */
export type Transaktion = Parameters<Parameters<Datenbank['transaction']>[0]>[0];
export type DbOderTx = Datenbank | Transaktion;

export function erzeugeDatenbank(url: string): Datenbank {
  const pool = new Pool({ connectionString: url, max: 10 });
  return drizzle(pool, { schema }) as Datenbank;
}

let standard: Datenbank | undefined;

/** Verbindung der laufenden Anwendung; wird erst beim ersten Zugriff aufgebaut (kein Zugriff beim Build). */
export function standardDatenbank(): Datenbank {
  if (!standard) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL ist nicht gesetzt (siehe .env.example)');
    standard = erzeugeDatenbank(url);
  }
  return standard;
}

export const MIGRATIONSORDNER = path.resolve(process.cwd(), 'drizzle');

export async function migriere(db: Datenbank): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONSORDNER });
}
