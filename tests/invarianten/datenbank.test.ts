/** Datenbank-Invarianten direkt gegen PostgreSQL (Plan 10): CHECK-Bedingungen, Schlüssel und Trigger. */
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { aktion, historieneintrag, person, vorgang, zustaendigkeit } from '../../src/infrastructure/db/schema';
import { rohVorgangAnlegen } from '../hilfen/befehle';
import { weltErzeugen, type Welt } from '../hilfen/welt';

let w: Welt;
beforeEach(async () => {
  w = await weltErzeugen();
});
afterEach(async () => {
  await w.beenden();
});

/** Fehlermeldung inklusive PostgreSQL-Ursache (drizzle verpackt den Treiberfehler). */
async function fehlerVon(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    const f = e as Error & { cause?: Error };
    return `${f.message} ${f.cause?.message ?? ''}`;
  }
  throw new Error('Erwarteter Datenbankfehler blieb aus');
}

async function annasVorgang() {
  return rohVorgangAnlegen(w, await w.person('Anna'), { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
}

describe('Stammdaten', () => {
  test('sieben Personen, drei Standorte, drei Themenbereiche, neun Zuständigkeiten', async () => {
    const zaehle = async (t: string) => (await w.db.execute(sql.raw(`select count(*)::int as n from ${t}`))).rows[0]!.n;
    expect(await zaehle('person')).toBe(7);
    expect(await zaehle('standort')).toBe(3);
    expect(await zaehle('themenbereich')).toBe(3);
    expect(await zaehle('zustaendigkeit')).toBe(9);
  });

  test('je Kombination Standort/Themenbereich genau eine Zuständigkeit', async () => {
    expect(
      await fehlerVon(w.db.insert(zustaendigkeit).values({ standortId: 'NORD', themenbereichId: 'IT', personId: 'anna-berger' })),
    ).toMatch(/zustaendigkeit_pk/);
  });

  test('Zuständigkeiten nur für Verantwortliche, nicht für die Geschäftsführung', async () => {
    await w.db.delete(zustaendigkeit).where(eq(zustaendigkeit.personId, 'lea-wolf'));
    expect(
      await fehlerVon(w.db.insert(zustaendigkeit).values({ standortId: 'NORD', themenbereichId: 'BETRIEBSAUSSTATTUNG', personId: 'clara-fink' })),
    ).toMatch(/nur für Verantwortliche/);
  });

  test('nur die zwei festen Rollen', async () => {
    expect(await fehlerVon(w.db.insert(person).values({ id: 'x', anzeigename: 'X', rolle: 'ADMIN' }))).toMatch(/person_rolle/);
  });
});

describe('Vorgang', () => {
  test('nur die sieben Statuswerte; die früheren Namen „OFFEN“ und „ANGEBOTE_OFFEN“ gibt es nicht mehr (U-01)', async () => {
    const v = await annasVorgang();
    expect(await fehlerVon(w.db.update(vorgang).set({ status: 'OFFEN' }).where(eq(vorgang.id, v.id)))).toMatch(/vorgang_status/);
    expect(await fehlerVon(w.db.update(vorgang).set({ status: 'ANGEBOTE_OFFEN' }).where(eq(vorgang.id, v.id)))).toMatch(
      /vorgang_status/,
    );
  });

  test('Storno-Ausgangsstatus genau im Status Storniert und nur mit aktivem Ausgang', async () => {
    const v = await annasVorgang();
    expect(await fehlerVon(w.db.update(vorgang).set({ status: 'STORNIERT' }).where(eq(vorgang.id, v.id)))).toMatch(
      /vorgang_storno_ausgangsstatus/,
    );
    expect(
      await fehlerVon(w.db.update(vorgang).set({ stornoAusgangsstatus: 'NEU' }).where(eq(vorgang.id, v.id))),
    ).toMatch(/vorgang_storno_ausgangsstatus/);
    expect(
      await fehlerVon(
        w.db.update(vorgang).set({ status: 'STORNIERT', stornoAusgangsstatus: 'ABGESCHLOSSEN' }).where(eq(vorgang.id, v.id)),
      ),
    ).toMatch(/vorgang_storno_ausgangsstatus/);
  });

  test('verantwortlich nur eine Verantwortliche mit Zuständigkeit am Standort', async () => {
    const v = await annasVorgang();
    expect(await fehlerVon(w.db.update(vorgang).set({ verantwortlichId: 'clara-fink' }).where(eq(vorgang.id, v.id)))).toMatch(
      /nur eine Verantwortliche/,
    );
    // Markus hat nur in Süd eine Zuständigkeit
    expect(
      await fehlerVon(w.db.update(vorgang).set({ verantwortlichId: 'markus-leitner' }).where(eq(vorgang.id, v.id))),
    ).toMatch(/keine Zuständigkeit am Standort NORD/);
    // Lea hat in Nord eine Zuständigkeit (z. B. nach Übernahme eines Klärungsfalls, GR-ORG-005)
    await w.db.update(vorgang).set({ verantwortlichId: 'lea-wolf' }).where(eq(vorgang.id, v.id));
  });

  test('Referenz, Standort und Anlagezeitpunkt sind unveränderlich', async () => {
    const v = await annasVorgang();
    expect(await fehlerVon(w.db.update(vorgang).set({ referenz: 'D-NORD-99' }).where(eq(vorgang.id, v.id)))).toMatch(
      /unveränderlich/,
    );
    expect(await fehlerVon(w.db.update(vorgang).set({ standortId: 'WEST' }).where(eq(vorgang.id, v.id)))).toMatch(
      /unveränderlich/,
    );
  });

  test('Beschreibung ist Pflicht', async () => {
    const v = await annasVorgang();
    expect(await fehlerVon(w.db.update(vorgang).set({ beschreibung: '  ' }).where(eq(vorgang.id, v.id)))).toMatch(
      /vorgang_beschreibung/,
    );
  });

  test('Referenzen D-<STANDORT>-<nn> je Standort fortlaufend', async () => {
    const anna = await w.person('Anna');
    const a = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const b = await rohVorgangAnlegen(w, anna, { standortId: 'WEST', themenbereichId: 'HAUSTECHNIK' });
    const c = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    expect([a.referenz, b.referenz, c.referenz]).toEqual(['D-NORD-01', 'D-WEST-01', 'D-NORD-02']);
  });
});

describe('Historie ist unveränderlich (GR-HIST-002)', () => {
  test('Historieneinträge lassen sich weder ändern noch löschen', async () => {
    const v = await annasVorgang();
    expect(
      await fehlerVon(w.db.update(historieneintrag).set({ feld: 'x' }).where(eq(historieneintrag.vorgangId, v.id))),
    ).toMatch(/Historie ist unveränderlich/);
    expect(await fehlerVon(w.db.delete(historieneintrag).where(eq(historieneintrag.vorgangId, v.id)))).toMatch(
      /Historie ist unveränderlich/,
    );
  });

  test('Aktionen lassen sich weder ändern noch löschen', async () => {
    await annasVorgang();
    expect(await fehlerVon(w.db.update(aktion).set({ rolle: 'GESCHAEFTSFUEHRUNG' }))).toMatch(/Historie ist unveränderlich/);
    expect(await fehlerVon(w.db.delete(aktion))).toMatch(/Historie ist unveränderlich/);
  });

  test('Übergangs-IDs nur T-01 bis T-21', async () => {
    const v = await annasVorgang();
    const [h] = await w.db.select().from(historieneintrag).where(eq(historieneintrag.vorgangId, v.id)).limit(1);
    const { id, ...rest } = h!;
    expect(id).toBeTruthy();
    expect(await fehlerVon(w.db.insert(historieneintrag).values({ ...rest, position: 99, uebergangId: 'T-22' }))).toMatch(
      /historie_uebergang/,
    );
  });
});
