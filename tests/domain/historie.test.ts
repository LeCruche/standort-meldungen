import { describe, expect, test } from 'vitest';
import { anlageAenderungen, feldAenderungen, normiere } from '../../src/domain/historie';

describe('Feldgenaue Historie (GR-HIST-001)', () => {
  test('nur tatsächlich geänderte Felder', () => {
    expect(feldAenderungen({ a: 1, b: 'x', c: true }, { a: 1, b: 'y' })).toEqual([{ feld: 'b', alt: 'x', neu: 'y' }]);
  });
  test('nicht übergebene Felder bleiben unberührt, null ist eine Änderung', () => {
    expect(feldAenderungen({ a: 1, b: 2 }, { a: undefined, b: null })).toEqual([{ feld: 'b', alt: 2, neu: null }]);
  });
  test('Datumswerte werden als ISO-Zeichenkette verglichen', () => {
    const d = new Date('2026-11-02T07:00:00Z');
    expect(feldAenderungen({ z: d }, { z: new Date(d) })).toEqual([]);
    expect(normiere(d)).toBe('2026-11-02T07:00:00.000Z');
  });
  test('Anlage: alle gesetzten Felder mit leerem altem Wert', () => {
    expect(anlageAenderungen({ id: 'x', a: 1, b: null }, ['id'])).toEqual([{ feld: 'a', alt: null, neu: 1 }]);
  });
});
