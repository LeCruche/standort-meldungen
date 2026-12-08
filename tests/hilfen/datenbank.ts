/**
 * Testdatenbanken: Eine migrierte Vorlage mit Stammdaten wird einmal je Testlauf erstellt;
 * jeder Test erhält eine eigene Kopie (`CREATE DATABASE … TEMPLATE`, Plan 10).
 */
import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { erzeugeDatenbank, migriere, type Datenbank } from '../../src/infrastructure/db/verbindung';
import { stammdatenAnlegen } from '../../src/infrastructure/demo/seed';

export const VORLAGE = 'reparatur_test_vorlage';

function adminUrl(): string {
  const url = process.env.TEST_ADMIN_DATABASE_URL;
  if (!url) throw new Error('TEST_ADMIN_DATABASE_URL ist nicht gesetzt (siehe .env.example)');
  return url;
}

function urlFuer(datenbank: string): string {
  const url = new URL(adminUrl());
  url.pathname = `/${datenbank}`;
  return url.toString();
}

async function admin<T>(arbeit: (c: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: adminUrl() });
  await client.connect();
  try {
    return await arbeit(client);
  } finally {
    await client.end();
  }
}

export async function vorlageErstellen(): Promise<void> {
  await admin(async (c) => {
    await c.query(`DROP DATABASE IF EXISTS ${VORLAGE} WITH (FORCE)`);
    await c.query(`CREATE DATABASE ${VORLAGE}`);
  });
  const db = erzeugeDatenbank(urlFuer(VORLAGE));
  try {
    await migriere(db);
    await stammdatenAnlegen(db);
  } finally {
    await db.$client.end();
  }
}

export async function vorlageEntfernen(): Promise<void> {
  await admin((c) => c.query(`DROP DATABASE IF EXISTS ${VORLAGE} WITH (FORCE)`));
}

export interface TestDatenbank {
  readonly db: Datenbank;
  entfernen(): Promise<void>;
}

export async function testDatenbank(): Promise<TestDatenbank> {
  const name = `reparatur_t_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  await admin(async (c) => {
    // Gleichzeitige Kopien derselben Vorlage können kurz kollidieren; dann erneut versuchen.
    for (let versuch = 1; ; versuch++) {
      try {
        await c.query(`CREATE DATABASE ${name} TEMPLATE ${VORLAGE}`);
        return;
      } catch (fehler) {
        if (versuch >= 10) throw fehler;
        await new Promise((r) => setTimeout(r, 50 * versuch));
      }
    }
  });
  const db = erzeugeDatenbank(urlFuer(name));
  return {
    db,
    async entfernen() {
      await db.$client.end();
      await admin((c) => c.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`));
    },
  };
}
