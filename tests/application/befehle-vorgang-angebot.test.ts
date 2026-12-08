/**
 * Befehle der Phase P1 mit Negativtests als Geschäftsführung und als fremde Verantwortliche (Plan 14).
 */
import { randomUUID } from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { angebotAblehnen, angebotBewerten, angebotErfassen } from '../../src/application/befehle/angebot';
import { angeboteAnfordern, vorgangAnlegen } from '../../src/application/befehle/vorgang';
import { vorgangDetail } from '../../src/application/abfragen/vorgang-detail';
import { cent } from '../../src/domain/betrag';
import type { Akteur } from '../../src/domain/typen';
import { aktion, angebot, reparaturschritt, vorgang } from '../../src/infrastructure/db/schema';
import { gegebenFuer, type Gegeben } from '../hilfen/gegeben';
import { weltErzeugen, type Welt } from '../hilfen/welt';

let w: Welt;
let g: Gegeben;
let anna: Akteur;
let david: Akteur;
let clara: Akteur;

beforeEach(async () => {
  w = await weltErzeugen();
  g = gegebenFuer(w);
  [anna, david, clara] = await Promise.all([w.person('Anna'), w.person('David'), w.person('Clara')]);
});
afterEach(async () => {
  await w.beenden();
});

const aktionen = async () => (await w.db.select({ n: count() }).from(aktion))[0]!.n;
const angebotsdaten = () => ({
  anbieter: 'Demo Klima GmbH',
  anbieterMail: 'angebot@demo-klima.example',
  leistungsumfang: 'Austausch Motor',
  betrag: cent(540_000),
  eingangsweg: 'MAIL' as const,
  eingangAm: new Date('2026-11-02T06:00:00Z'),
});

describe('Vorgang anlegen (GR-REP-001, GR-ORG-002, T-01)', () => {
  test('Matrix bestimmt die Verantwortliche; Schritt 1 entsteht mit', async () => {
    const e = await vorgangAnlegen(w, anna, { standortId: 'WEST', themenbereichId: 'HAUSTECHNIK', beschreibung: ' Heizung tropft ' });
    expect(e).toMatchObject({ ok: true, wert: { referenz: 'D-WEST-01' } });
    const d = (await vorgangDetail(w, anna, 'D-WEST-01'))!;
    expect(d.vorgang).toMatchObject({ verantwortlichId: 'anna-berger', status: 'OFFEN', beschreibung: 'Heizung tropft' });
    expect(d.schritte.map((s) => [s.nummer, s.leistungsbeschreibung, s.istAktuell])).toEqual([[1, 'Heizung tropft', true]]);
  });

  test.each([
    [{ themenbereichId: 'HAUSTECHNIK', beschreibung: 'x' }, 'Standort'],
    [{ standortId: 'NORD', beschreibung: 'x' }, 'Themenbereich'],
    [{ standortId: 'NORD', themenbereichId: 'HAUSTECHNIK', beschreibung: '  ' }, 'Beschreibung'],
    [{}, 'Standort, Themenbereich, Beschreibung'],
  ])('unvollständige Anlage wird nicht übernommen: %o', async (daten, hinweis) => {
    expect(await vorgangAnlegen(w, anna, daten)).toEqual({ ok: false, grund: 'PFLICHTANGABE_FEHLT', hinweis });
    expect((await w.db.select({ n: count() }).from(vorgang))[0]!.n).toBe(0);
  });

  test('fremde Zuständigkeit: Anna kann keinen IT-Vorgang in Nord anlegen', async () => {
    expect(await vorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'IT', beschreibung: 'Drucker' })).toMatchObject({
      ok: false,
      grund: 'KEINE_BERECHTIGUNG',
    });
  });

  test('die Geschäftsführung legt keine Vorgänge an', async () => {
    expect(await vorgangAnlegen(w, clara, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK', beschreibung: 'x' })).toEqual({
      ok: false,
      grund: 'KEINE_BERECHTIGUNG',
    });
  });

  test('unbekannte Kombination erfindet keine Zuständigkeit', async () => {
    expect(await vorgangAnlegen(w, anna, { standortId: 'OST', themenbereichId: 'HAUSTECHNIK', beschreibung: 'x' })).toEqual({
      ok: false,
      grund: 'ZUSTAENDIGKEIT_UNKLAR',
    });
  });

  test('doppelt abgeschicktes Anlageformular erzeugt genau einen Vorgang', async () => {
    const kennung = randomUUID();
    const daten = { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK', beschreibung: 'Lüftung' };
    const [a, b] = await Promise.all([
      vorgangAnlegen(w, anna, daten, { anfrageKennung: kennung }),
      vorgangAnlegen(w, anna, daten, { anfrageKennung: kennung }),
    ]);
    expect(a.ok && b.ok && a.wert.referenz === b.wert.referenz).toBe(true);
    expect((await w.db.select({ n: count() }).from(vorgang))[0]!.n).toBe(1);
  });
});

describe('Angebote anfordern (T-03)', () => {
  test('aus Offen nach Angebote offen, danach ohne weiteren Statuswechsel', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    expect(await angeboteAnfordern(w, anna, { vorgangId: v.id, hinweis: 'Demo Klima und Demo Service angefragt' })).toEqual({
      ok: true,
      wert: { status: 'ANGEBOTE_OFFEN' },
    });
    expect(await angeboteAnfordern(w, anna, { vorgangId: v.id })).toEqual({ ok: true, wert: { status: 'ANGEBOTE_OFFEN' } });
    const h = await w.historie(v.id);
    expect(h.filter((x) => x.ereignisart === 'ANGEBOTE_ANGEFORDERT').map((x) => x.neuerWert)).toEqual([
      'Demo Klima und Demo Service angefragt',
      'Angebote angefordert',
    ]);
    expect(h.filter((x) => x.uebergangId === 'T-03')).toHaveLength(1);
  });

  test('Geschäftsführung: keine Berechtigung; fremde Verantwortliche: nicht gefunden; nichts geschrieben', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const vorher = await aktionen();
    expect(await angeboteAnfordern(w, clara, { vorgangId: v.id })).toEqual({ ok: false, grund: 'KEINE_BERECHTIGUNG' });
    expect(await angeboteAnfordern(w, david, { vorgangId: v.id })).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
    expect(await aktionen()).toBe(vorher);
    expect((await w.vorgangLesen(v.id))!.status).toBe('OFFEN');
  });
});

describe('Angebot erfassen (GR-REP-009, TK-01)', () => {
  test('aus Offen: T-03; weitere Angebote ohne Statuswechsel; Referenzen werden vergeben', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const a = await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten() });
    const b = await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), anbieter: 'Demo Service GmbH' });
    expect(a).toMatchObject({ ok: true, wert: { referenz: 'A-1', schrittNummer: 1, status: 'ANGEBOTE_OFFEN' } });
    expect(b).toMatchObject({ ok: true, wert: { referenz: 'A-2', status: 'ANGEBOTE_OFFEN' } });
    expect((await w.historie(v.id)).filter((h) => h.uebergangId === 'T-03')).toHaveLength(1);
  });

  test('Anbieter-Mailadresse ist Pflicht und wird geprüft und normalisiert', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), anbieterMail: '' })).toEqual({
      ok: false,
      grund: 'PFLICHTANGABE_FEHLT',
      hinweis: 'Anbieter-Mailadresse',
    });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), anbieterMail: 'kein-mail' })).toMatchObject({
      ok: false,
      grund: 'UNGUELTIGE_EINGABE',
    });
    await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), anbieterMail: ' Angebot@Demo-Klima.example ' });
    const [a] = await w.db.select().from(angebot);
    expect(a!.anbieterMail).toBe('angebot@demo-klima.example');
    expect((await w.vorgangLesen(v.id))!.status).toBe('ANGEBOTE_OFFEN');
  });

  test('alle Pflichtangaben; Eingang nicht in der Zukunft; Betrag nicht negativ', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id })).toEqual({
      ok: false,
      grund: 'PFLICHTANGABE_FEHLT',
      hinweis: 'Anbieter, Anbieter-Mailadresse, Leistungsumfang, Bruttobetrag, Eingangsweg, Eingangszeitpunkt',
    });
    const zukunft = new Date((await w.uhr.jetzt()).getTime() + 60_000);
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), eingangAm: zukunft })).toMatchObject({
      ok: false,
      grund: 'UNGUELTIGE_EINGABE',
    });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), betrag: cent(-1) })).toMatchObject({
      ok: false,
      grund: 'UNGUELTIGE_EINGABE',
    });
    expect((await w.vorgangLesen(v.id))!.status).toBe('OFFEN');
  });

  test('doppelte Angebotsreferenz und unbekannter Schritt werden abgelehnt', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    await g.angebot(anna, v.id, { referenz: 'A-N1', betragCent: 100 });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), referenz: 'A-N1' })).toMatchObject({
      ok: false,
      grund: 'UNGUELTIGE_EINGABE',
    });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, ...angebotsdaten(), schrittNummer: 2 })).toEqual({
      ok: false,
      grund: 'SCHRITT_UNBEKANNT',
    });
  });

  test('Geschäftsführung und fremde Verantwortliche können nicht erfassen', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    expect(await angebotErfassen(w, clara, { vorgangId: v.id, ...angebotsdaten() })).toEqual({ ok: false, grund: 'KEINE_BERECHTIGUNG' });
    expect(await angebotErfassen(w, david, { vorgangId: v.id, ...angebotsdaten() })).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
    expect((await w.db.select({ n: count() }).from(angebot))[0]!.n).toBe(0);
  });

  test('veraltetes Formular wird abgelehnt', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    await g.angebot(anna, v.id, { betragCent: 100 });
    expect(await angebotErfassen(w, anna, { vorgangId: v.id, version: 1, ...angebotsdaten() })).toEqual({ ok: false, grund: 'VERALTET' });
  });
});

describe('Angebot bewerten und ablehnen (GR-REP-003)', () => {
  async function vorgangMitAngebot() {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    const a = await g.angebot(anna, v.id, { betragCent: 540_000 });
    return { v, a };
  }

  test('Ungeprüft, Geeignet und Ungeeignet sind unterscheidbar und nachvollziehbar', async () => {
    const { v, a } = await vorgangMitAngebot();
    expect(await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'GEEIGNET' })).toEqual({ ok: true, wert: { bewertung: 'GEEIGNET' } });
    expect(await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'UNGEEIGNET' })).toMatchObject({ ok: true });
    const h = (await w.historie(v.id)).filter((x) => x.ereignisart === 'BEWERTET');
    expect(h.map((x) => [x.feld, x.alterWert, x.neuerWert])).toEqual([
      ['bewertung', 'UNGEPRUEFT', 'GEEIGNET'],
      ['bewertung', 'GEEIGNET', 'UNGEEIGNET'],
    ]);
    expect((await w.vorgangLesen(v.id))!.status).toBe('ANGEBOTE_OFFEN');
  });

  test('Ablehnung nur bei Ungeeignet und mit Begründung; danach keine Bewertung mehr', async () => {
    const { v, a } = await vorgangMitAngebot();
    expect(await angebotAblehnen(w, anna, { angebotId: a.id, grund: 'zu teuer' })).toEqual({ ok: false, grund: 'ABLEHNUNG_NUR_UNGEEIGNET' });
    await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'UNGEEIGNET' });
    expect(await angebotAblehnen(w, anna, { angebotId: a.id, grund: '   ' })).toEqual({ ok: false, grund: 'ABLEHNUNG_NUR_UNGEEIGNET' });
    expect(await angebotAblehnen(w, anna, { angebotId: a.id, grund: 'Leistungsumfang passt nicht' })).toEqual({
      ok: true,
      wert: { abgelehnt: true },
    });
    expect(await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'GEEIGNET' })).toEqual({ ok: false, grund: 'ANGEBOT_ABGELEHNT' });
    const h = (await w.historie(v.id)).filter((x) => x.ereignisart === 'ABGELEHNT');
    expect(h.map((x) => [x.feld, x.neuerWert]).sort()).toEqual([
      ['abgelehnt', true],
      ['ablehnungsgrund', 'Leistungsumfang passt nicht'],
    ]);
  });

  test('ungültiger Bewertungswert', async () => {
    const { a } = await vorgangMitAngebot();
    expect(await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'SUPER' as never })).toMatchObject({
      ok: false,
      grund: 'UNGUELTIGE_EINGABE',
    });
  });

  test('Geschäftsführung und fremde Verantwortliche können weder bewerten noch ablehnen', async () => {
    const { a } = await vorgangMitAngebot();
    await angebotBewerten(w, anna, { angebotId: a.id, bewertung: 'UNGEEIGNET' });
    const vorher = await aktionen();
    expect(await angebotBewerten(w, clara, { angebotId: a.id, bewertung: 'GEEIGNET' })).toEqual({ ok: false, grund: 'KEINE_BERECHTIGUNG' });
    expect(await angebotBewerten(w, david, { angebotId: a.id, bewertung: 'GEEIGNET' })).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
    expect(await angebotAblehnen(w, clara, { angebotId: a.id, grund: 'x' })).toEqual({ ok: false, grund: 'KEINE_BERECHTIGUNG' });
    expect(await angebotAblehnen(w, david, { angebotId: a.id, grund: 'x' })).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
    expect(await aktionen()).toBe(vorher);
  });

  test('unbekanntes Angebot: nicht gefunden', async () => {
    expect(await angebotBewerten(w, anna, { angebotId: randomUUID(), bewertung: 'GEEIGNET' })).toEqual({ ok: false, grund: 'NICHT_GEFUNDEN' });
  });

  test('in Offen gibt es nichts zu bewerten (Status Offen hat keine Angebote im aktuellen Abschnitt)', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    // Angebot direkt in der Datenbank, um den Status Offen zu behalten (nur für diesen Regeltest)
    const [s] = await w.db.select().from(reparaturschritt).where(eq(reparaturschritt.vorgangId, v.id));
    const [a] = await w.db
      .insert(angebot)
      .values({
        vorgangId: v.id,
        schrittId: s!.id,
        referenz: 'X',
        anbieter: 'A',
        anbieterMail: 'a@b.example',
        leistungsumfang: 'L',
        betragCent: 1,
        eingangsweg: 'MAIL',
        eingangAm: new Date(),
        erfasstAm: new Date(),
      })
      .returning();
    expect(await angebotBewerten(w, anna, { angebotId: a!.id, bewertung: 'GEEIGNET' })).toEqual({ ok: false, grund: 'IM_STATUS_NICHT_MOEGLICH' });
  });
});

describe('Lesemodell der Detailansicht (Plan 5.6)', () => {
  test('fremde Verantwortliche sehen den Vorgang nicht; die Geschäftsführung liest ohne Bearbeitungsrecht', async () => {
    const v = await g.vorgang(anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' });
    await g.angebot(anna, v.id, { betragCent: 100 });
    expect(await vorgangDetail(w, david, v.referenz)).toBeUndefined();
    const fuerClara = (await vorgangDetail(w, clara, v.referenz))!;
    expect(fuerClara.darfBearbeiten).toBe(false);
    expect(fuerClara.schritte[0]!.angebote).toHaveLength(1);
    expect((await vorgangDetail(w, anna, v.referenz))!.darfBearbeiten).toBe(true);
  });
});
