import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { historieFuer, sichtbareVorgaenge, vorgangFuer } from '../../src/application/abfragen/sichtbarkeit';
import { akteurAufloesen, demoPersonen } from '../../src/application/abfragen/organisation';
import { rohVorgangAnlegen } from '../hilfen/befehle';
import { weltErzeugen, type Welt } from '../hilfen/welt';

let w: Welt;
beforeEach(async () => {
  w = await weltErzeugen();
  const anna = await w.person('Anna');
  const david = await w.person('David');
  await rohVorgangAnlegen(w, anna, { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK' }); // D-NORD-01
  await rohVorgangAnlegen(w, anna, { standortId: 'WEST', themenbereichId: 'HAUSTECHNIK' }); // D-WEST-01
  await rohVorgangAnlegen(w, david, { standortId: 'SUED', themenbereichId: 'IT' }); // D-SUED-01
});
afterEach(async () => {
  await w.beenden();
});

describe('Sichtbarkeit (GR-ORG-001, Plan 5.6)', () => {
  test('Verantwortliche sehen nur eigene Vorgänge', async () => {
    const liste = await sichtbareVorgaenge(w, await w.person('Anna'));
    expect(liste.map((v) => v.referenz)).toEqual(['D-NORD-01', 'D-WEST-01']);
  });

  test('Geschäftsführung sieht alle Vorgänge', async () => {
    const liste = await sichtbareVorgaenge(w, await w.person('Clara'));
    expect(liste.map((v) => v.referenz)).toEqual(['D-NORD-01', 'D-SUED-01', 'D-WEST-01']);
  });

  test('Filter wirken nur innerhalb der sichtbaren Menge (GR-DASH-002)', async () => {
    const anna = await w.person('Anna');
    expect(await sichtbareVorgaenge(w, anna, { verantwortlichId: 'david-kern' })).toEqual([]);
    expect(await sichtbareVorgaenge(w, anna, { standortId: 'SUED' })).toEqual([]);
    const clara = await w.person('Clara');
    const annas = await sichtbareVorgaenge(w, clara, { verantwortlichId: 'anna-berger' });
    expect(annas.map((v) => v.referenz)).toEqual(['D-NORD-01', 'D-WEST-01']);
  });

  test('fremder Vorgang ist „nicht gefunden“, Detail und Historie eingeschlossen', async () => {
    const anna = await w.person('Anna');
    expect(await vorgangFuer(w, anna, 'D-SUED-01')).toBeUndefined();
    expect(await historieFuer(w, anna, 'D-SUED-01')).toBeUndefined();
    expect(await vorgangFuer(w, anna, 'D-NORD-01')).toMatchObject({ verantwortlich: 'Anna Berger', status: 'OFFEN' });
  });

  test('Geschäftsführung liest Detail und Historie aller Vorgänge', async () => {
    const clara = await w.person('Clara');
    expect(await vorgangFuer(w, clara, 'D-SUED-01')).toMatchObject({ verantwortlich: 'David Kern' });
    const h = await historieFuer(w, clara, 'D-SUED-01');
    expect(h!.length).toBeGreaterThan(0);
    expect(h![0]).toMatchObject({ person: 'David Kern', rolle: 'VERANTWORTLICHE', uebergangId: 'T-01' });
  });
});

describe('Personenwahl (GR-ORG-003)', () => {
  test('sieben Demo-Personen, Geschäftsführung zuerst', async () => {
    const personen = await demoPersonen(w);
    expect(personen).toHaveLength(7);
    expect(personen[0]).toMatchObject({ anzeigename: 'Clara Fink', rolle: 'GESCHAEFTSFUEHRUNG' });
  });

  test('unbekannte oder fehlende Personenkennung ergibt keinen Akteur', async () => {
    expect(await akteurAufloesen(w, 'unbekannt')).toBeUndefined();
    expect(await akteurAufloesen(w, undefined)).toBeUndefined();
  });
});
