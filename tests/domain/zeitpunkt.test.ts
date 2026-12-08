import { describe, expect, test } from 'vitest';
import { ausJson, exakt, liegtVor, unbekannt, zeitraum, zuJson } from '../../src/domain/zeitpunkt';

const t = (s: string) => new Date(`2026-11-02T${s}:00Z`);

describe('Unsichere Zeitpunkte (TE-06, GR-REP-021)', () => {
  test('exakte Zeitpunkte', () => {
    expect(liegtVor(exakt(t('07:00')), exakt(t('08:00')))).toBe('JA');
    expect(liegtVor(exakt(t('08:00')), exakt(t('07:00')))).toBe('NEIN');
    expect(liegtVor(exakt(t('08:00')), exakt(t('08:00')))).toBe('NEIN');
  });

  test('Zeitraum vollständig davor ist sicher früher', () => {
    expect(liegtVor(zeitraum(t('06:00'), t('07:00')), exakt(t('08:00')))).toBe('JA');
  });

  test('überlappender Zeitraum bleibt unklar und wird nicht geraten', () => {
    expect(liegtVor(zeitraum(t('06:00'), t('09:00')), exakt(t('08:00')))).toBe('UNKLAR');
  });

  test('unbekannter Zeitpunkt ist immer unklar', () => {
    expect(liegtVor(unbekannt(), exakt(t('08:00')))).toBe('UNKLAR');
    expect(liegtVor(exakt(t('08:00')), unbekannt())).toBe('UNKLAR');
  });

  test('Zeitraum mit Ende vor Beginn ist ungültig', () => {
    expect(() => zeitraum(t('09:00'), t('08:00'))).toThrow(RangeError);
  });

  test('Serialisierung ist verlustfrei', () => {
    for (const z of [exakt(t('07:00')), zeitraum(t('06:00'), t('07:00'), 'ANGEGEBEN'), unbekannt()]) {
      expect(ausJson(zuJson(z))).toEqual(z);
    }
  });
});
