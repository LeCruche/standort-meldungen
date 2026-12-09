import { describe, expect, test } from 'vitest';
import {
  AKTIVE_STATUS,
  STATUS_WERTE,
  UEBERGAENGE,
  UEBERGANG_IDS,
  uebergangFuer,
  wiederoeffnungsziele,
  type Status,
} from '../../src/domain/status';

/** Erwartete Kanten laut Statusmodell, unabhängig von der Implementierung notiert. */
const ERLAUBT: Record<string, string> = {
  'NEU>ANGEBOTE_EINHOLEN': 'T-03',
  'NEU>BEAUFTRAGT': 'T-04',
  'ANGEBOT_AUSGEWAEHLT>BEAUFTRAGT': 'T-05',
  'BEAUFTRAGT>ERGEBNIS_PRUEFEN': 'T-06',
  'ERGEBNIS_PRUEFEN>ABGESCHLOSSEN': 'T-07',
  'ERGEBNIS_PRUEFEN>ANGEBOTE_EINHOLEN': 'T-08',
  'ERGEBNIS_PRUEFEN>BEAUFTRAGT': 'T-09',
  'NEU>STORNIERT': 'T-10',
  'ANGEBOTE_EINHOLEN>STORNIERT': 'T-11',
  'BEAUFTRAGT>STORNIERT': 'T-12',
  'ERGEBNIS_PRUEFEN>STORNIERT': 'T-13',
  'STORNIERT>NEU': 'T-14',
  'STORNIERT>ANGEBOTE_EINHOLEN': 'T-15',
  'STORNIERT>BEAUFTRAGT': 'T-16',
  'STORNIERT>ERGEBNIS_PRUEFEN': 'T-17',
  'ANGEBOTE_EINHOLEN>ANGEBOT_AUSGEWAEHLT': 'T-18',
  'ANGEBOT_AUSGEWAEHLT>STORNIERT': 'T-20',
  'STORNIERT>ANGEBOT_AUSGEWAEHLT': 'T-21',
};

describe('Statusmaschine', () => {
  test('sieben Status, beginnend mit Neu (U-01)', () => {
    expect(STATUS_WERTE).toHaveLength(7);
    expect(STATUS_WERTE[0]).toBe('NEU');
    expect(STATUS_WERTE).not.toContain('OFFEN');
  });

  test('genau 18 Übergänge; T-02 und T-19 sind entfallen (U-01)', () => {
    expect(UEBERGANG_IDS).toHaveLength(18);
    const erwartet = Array.from({ length: 20 }, (_, i) => `T-${String(i + 2).padStart(2, '0')}`).filter(
      (id) => id !== 'T-02' && id !== 'T-19',
    );
    expect(UEBERGANG_IDS).toEqual(erwartet);
  });

  const paare = STATUS_WERTE.flatMap((von) => STATUS_WERTE.map((nach) => [von, nach] as [Status, Status]));
  test('49 Statuspaare geprüft', () => expect(paare).toHaveLength(49));

  test.each(paare)('%s → %s', (von, nach) => {
    expect(uebergangFuer(von, nach) ?? null).toBe(ERLAUBT[`${von}>${nach}`] ?? null);
  });

  test('Abgeschlossen hat keine Ausgangskante (O-03)', () => {
    expect(Object.values(UEBERGAENGE).filter(([von]) => (von as string) === 'ABGESCHLOSSEN')).toHaveLength(0);
  });

  test('Storniert hat nur die fünf Wiederöffnungskanten', () => {
    const ziele = Object.values(UEBERGAENGE)
      .filter(([von]) => von === 'STORNIERT')
      .map(([, nach]) => nach)
      .sort();
    expect(ziele).toEqual([...AKTIVE_STATUS].sort());
  });
});

describe('Obergrenze bei Wiederöffnung (GR-REP-022)', () => {
  test.each([
    ['NEU', ['NEU']],
    ['ANGEBOTE_EINHOLEN', ['NEU', 'ANGEBOTE_EINHOLEN']],
    ['ANGEBOT_AUSGEWAEHLT', ['NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT']],
    ['BEAUFTRAGT', ['NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT']],
    ['ERGEBNIS_PRUEFEN', ['NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN']],
  ] as const)('storniert aus %s', (ausgang, ziele) => {
    expect(wiederoeffnungsziele(ausgang)).toEqual(ziele);
  });
});
