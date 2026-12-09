import { randomUUID } from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { befehlAusfuehren } from '../../src/application/unit-of-work';
import { ablehnung, erfolg, type Akteur } from '../../src/domain/typen';
import { aktion, historieneintrag, vorgang } from '../../src/infrastructure/db/schema';
import { rohVorgangAnlegen } from '../hilfen/befehle';
import { STARTZEIT, weltErzeugen, type Welt } from '../hilfen/welt';

let w: Welt;
let anna: Akteur;
beforeEach(async () => {
  w = await weltErzeugen();
  anna = await w.person('Anna');
});
afterEach(async () => {
  await w.beenden();
});

const anzahl = async (t: typeof aktion | typeof historieneintrag) => (await w.db.select({ n: count() }).from(t))[0]!.n;

/** Testbefehl: Statuswechsel über einen Übergang. */
function wechseln(id: string, uebergang: 'T-03' | 'T-10' | 'T-14' | 'T-07', optionen: { version?: number; kennung?: string } = {}) {
  return befehlAusfuehren(
    w,
    { akteur: anna, befehl: `TEST_${uebergang}`, ...(optionen.kennung ? { anfrageKennung: optionen.kennung } : {}) },
    async (uow) => {
      const gesperrt = await uow.vorgangSperren(id, optionen.version);
      if (!gesperrt.ok) return gesperrt;
      const neu = await uow.statusWechseln(gesperrt.wert, uebergang);
      if (!neu.ok) return neu;
      return erfolg({ status: neu.wert.status });
    },
  );
}

describe('Unit of Work: Änderung und Historie in einer Transaktion', () => {
  test('Anlage (T-01) schreibt feldgenaue Historie mit Person, damaliger Rolle und Erfassungszeit', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK', beschreibung: 'Lüftungsmotor defekt' });
    const historie = await w.historie(v.id);
    expect(new Set(historie.map((h) => h.aktionId)).size).toBe(1);
    expect(historie.every((h) => h.uebergangId === 'T-01' && h.ereignisart === 'ANGELEGT')).toBe(true);
    expect(historie[0]!.aktion).toMatchObject({ personId: 'anna-berger', rolle: 'VERANTWORTLICHE', herkunft: 'MANUELL', erfasstAm: STARTZEIT });
    const felder = Object.fromEntries(historie.map((h) => [h.feld, h.neuerWert]));
    expect(felder).toMatchObject({
      referenz: 'D-NORD-01',
      status: 'NEU',
      standortId: 'NORD',
      themenbereichId: 'HAUSTECHNIK',
      verantwortlichId: 'anna-berger',
      beschreibung: 'Lüftungsmotor defekt',
    });
    expect(historie.every((h) => h.alterWert === null)).toBe(true);
  });

  test('Statuswechsel trägt die Übergangs-ID, alten und neuen Wert und erhöht die Version einmal', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    w.uhr.vorstellen(60_000);
    expect(await wechseln(v.id, 'T-03', { version: 1 })).toEqual({ ok: true, wert: { status: 'ANGEBOTE_EINHOLEN' } });
    const h = (await w.historie(v.id)).filter((x) => x.uebergangId === 'T-03');
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ feld: 'status', alterWert: 'NEU', neuerWert: 'ANGEBOTE_EINHOLEN', ereignisart: 'STATUSWECHSEL' });
    expect((await w.vorgangLesen(v.id))!.version).toBe(2);
  });

  test('Stornierung speichert den Ausgangsstatus, Wiederöffnung entfernt ihn', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    await wechseln(v.id, 'T-10');
    expect(await w.vorgangLesen(v.id)).toMatchObject({ status: 'STORNIERT', stornoAusgangsstatus: 'NEU' });
    await wechseln(v.id, 'T-14');
    expect(await w.vorgangLesen(v.id)).toMatchObject({ status: 'NEU', stornoAusgangsstatus: null });
    const storno = (await w.historie(v.id)).filter((h) => h.uebergangId === 'T-10').map((h) => h.feld);
    expect(storno.sort()).toEqual(['status', 'stornoAusgangsstatus']);
  });

  test('unzulässiger Übergang wird abgelehnt und hinterlässt nichts, auch keine Aktion', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const vorher = [await anzahl(aktion), await anzahl(historieneintrag)];
    expect(await wechseln(v.id, 'T-07')).toEqual({ ok: false, grund: 'UNGUELTIGER_UEBERGANG' });
    expect([await anzahl(aktion), await anzahl(historieneintrag)]).toEqual(vorher);
    expect((await w.vorgangLesen(v.id))!).toMatchObject({ status: 'NEU', version: 1 });
  });

  test('Ablehnung nach bereits geschriebenen Änderungen rollt alles zurück', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const ergebnis = await befehlAusfuehren(w, { akteur: anna, befehl: 'TEST' }, async (uow) => {
      const g = await uow.vorgangSperren(v.id);
      if (!g.ok) return g;
      await uow.vorgangAendern(g.wert, { beschreibung: 'geändert' });
      return ablehnung('PFLICHTANGABE_FEHLT');
    });
    expect(ergebnis).toEqual({ ok: false, grund: 'PFLICHTANGABE_FEHLT' });
    expect((await w.vorgangLesen(v.id))!.beschreibung).toBe('Testvorgang');
  });

  test('veraltete Version wird abgelehnt', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    await wechseln(v.id, 'T-03', { version: 1 });
    expect(await wechseln(v.id, 'T-10', { version: 1 })).toEqual({ ok: false, grund: 'VERALTET' });
  });

  test('unbekannter Vorgang: nicht gefunden', async () => {
    expect(await wechseln(randomUUID(), 'T-03')).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
  });

  test('unveränderte Felder erzeugen keinen Historieneintrag und keine neue Version', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const vorher = await anzahl(historieneintrag);
    await befehlAusfuehren(w, { akteur: anna, befehl: 'TEST' }, async (uow) => {
      const g = await uow.vorgangSperren(v.id);
      if (!g.ok) return g;
      await uow.vorgangAendern(g.wert, { beschreibung: 'Testvorgang' });
      return erfolg(null);
    });
    expect(await anzahl(historieneintrag)).toBe(vorher);
    expect((await w.vorgangLesen(v.id))!.version).toBe(1);
  });
});

describe('Schutz gegen Doppelaktionen (Plan 3, Grundsatz 5)', () => {
  test('erneut gesendete Anfrage liefert die bisherige Antwort ohne zweite Ausführung', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const kennung = randomUUID();
    const erste = await wechseln(v.id, 'T-03', { version: 1, kennung });
    const aktionen = await anzahl(aktion);
    const zweite = await wechseln(v.id, 'T-03', { version: 1, kennung });
    expect(erste).toEqual({ ok: true, wert: { status: 'ANGEBOTE_EINHOLEN' } });
    expect(zweite).toEqual({ ok: true, wert: { status: 'ANGEBOTE_EINHOLEN' }, wiederholt: true });
    expect(await anzahl(aktion)).toBe(aktionen);
    expect((await w.vorgangLesen(v.id))!.version).toBe(2);
  });

  test('gleichzeitige Absendung derselben Anfrage wird genau einmal ausgeführt', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const kennung = randomUUID();
    const ergebnisse = await Promise.all([1, 2, 3].map(() => wechseln(v.id, 'T-03', { kennung })));
    expect(ergebnisse.every((e) => e.ok)).toBe(true);
    expect(ergebnisse.filter((e) => !('wiederholt' in e))).toHaveLength(1);
    const t03 = (await w.historie(v.id)).filter((h) => h.uebergangId === 'T-03');
    expect(t03).toHaveLength(1);
  });

  test('zwei offene Tabs mit derselben Version: nur einer gewinnt, der andere ist veraltet', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const [a, b] = await Promise.all([wechseln(v.id, 'T-03', { version: 1 }), wechseln(v.id, 'T-10', { version: 1 })]);
    expect([a, b].filter((e) => e.ok)).toHaveLength(1);
    expect([a, b].filter((e) => !e.ok)).toEqual([{ ok: false, grund: 'VERALTET' }]);
  });

  test('Anfragekennung einer anderen Person wird nicht wiederverwendet', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const kennung = randomUUID();
    await wechseln(v.id, 'T-03', { kennung });
    const david = await w.person('David');
    const fremd = await befehlAusfuehren(w, { akteur: david, befehl: 'TEST_T-03', anfrageKennung: kennung }, async () =>
      erfolg('ausgeführt'),
    );
    expect(fremd).toMatchObject({ ok: false, grund: 'KEINE_BERECHTIGUNG' });
  });
});

describe('Datenbankzustand nach Befehlen', () => {
  test('Vorgangsversion beginnt bei 1', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const [zeile] = await w.db.select({ version: vorgang.version }).from(vorgang).where(eq(vorgang.id, v.id));
    expect(zeile!.version).toBe(1);
  });
});

describe('Reihenfolge der Historie', () => {
  test('Aktionen mit gleicher Erfassungszeit behalten ihre tatsächliche Reihenfolge', async () => {
    const v = await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    for (const beschreibung of ['eins', 'zwei', 'drei', 'vier', 'fünf']) {
      await befehlAusfuehren(w, { akteur: anna, befehl: 'TEST' }, async (uow) => {
        const g = await uow.vorgangSperren(v.id);
        if (!g.ok) return g;
        await uow.vorgangAendern(g.wert, { beschreibung });
        return erfolg(null);
      });
    }
    const werte = (await w.historie(v.id)).filter((h) => h.ereignisart === 'GEAENDERT').map((h) => h.neuerWert);
    expect(werte).toEqual(['eins', 'zwei', 'drei', 'vier', 'fünf']);
  });

  test('ein Befehl ohne Änderung hinterlässt keine leere Aktion', async () => {
    const vorher = await anzahl(aktion);
    await befehlAusfuehren(w, { akteur: anna, befehl: 'TEST' }, async () => erfolg(null));
    expect(await anzahl(aktion)).toBe(vorher);
  });
});
