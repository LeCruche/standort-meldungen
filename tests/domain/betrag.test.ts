import { describe, expect, test } from 'vitest';
import { cent, euro, formatEuro, istKostenabweichung, parseEuro, ueberFreigabegrenze } from '../../src/domain/betrag';

describe('Beträge in Cent (TE-05)', () => {
  test.each([
    ['10.000,00', 1_000_000],
    ['10000,00', 1_000_000],
    ['10.000', 1_000_000],
    ['8000.00', 800_000],
    ['5.400 €', 540_000],
    ['2500,5', 250_050],
    ['0', 0],
    ['10.000,01', 1_000_001],
  ])('parseEuro(%s) = %i Cent', (eingabe, erwartet) => {
    expect(parseEuro(eingabe)).toBe(erwartet);
  });

  test.each(['', 'abc', '10,000.00', '1,2,3', '10.00.00'])('mehrdeutige Eingabe %s ergibt keinen Wert', (eingabe) => {
    expect(parseEuro(eingabe)).toBeUndefined();
  });

  test('keine Gleitkommabeträge', () => {
    expect(() => cent(1.5)).toThrow(RangeError);
    expect(euro(0.1 + 0.2)).toBe(30);
  });

  test('Anzeige in Euro', () => {
    expect(formatEuro(cent(1_050_000)).replace(/\s/g, ' ')).toMatch(/10[.\s ]?500,00/);
  });
});

describe('Freigabegrenze (GR-REP-005, GR-REP-006)', () => {
  test('genau 10.000,00 € braucht keine Geschäftsführungsfreigabe', () => {
    expect(ueberFreigabegrenze(cent(1_000_000))).toBe(false);
  });
  test('10.000,01 € braucht eine Geschäftsführungsfreigabe', () => {
    expect(ueberFreigabegrenze(cent(1_000_001))).toBe(true);
  });
});

describe('Kostenabweichung (GR-REP-024)', () => {
  test('genau 20 % ist keine Kostenabweichung', () => {
    expect(istKostenabweichung(cent(800_000), cent(160_000))).toBe(false);
  });
  test('20 % plus 1 Cent ist eine Kostenabweichung', () => {
    expect(istKostenabweichung(cent(800_000), cent(160_001))).toBe(true);
  });
  test('Geschäftsfall D-NORD-01: 2.500 € auf 8.000 € (31,25 %)', () => {
    expect(istKostenabweichung(cent(800_000), cent(250_000))).toBe(true);
  });
  test('keine Mehrkosten, keine Abweichung', () => {
    expect(istKostenabweichung(cent(800_000), cent(0))).toBe(false);
    expect(istKostenabweichung(cent(800_000), cent(-50_000))).toBe(false);
  });
});
