/**
 * Beträge als ganze Cent (TE-05). Keine Gleitkommazahlen in fachlichen Berechnungen.
 */
import { FREIGABEGRENZE_CENT, KOSTENABWEICHUNG_SCHWELLE_PROZENT } from '../config/konstanten';

declare const centMarke: unique symbol;
/** Bruttobetrag in Euro-Cent. */
export type Cent = number & { readonly [centMarke]: 'Cent' };

export function cent(wert: number): Cent {
  if (!Number.isSafeInteger(wert)) throw new RangeError(`Kein ganzzahliger Centbetrag: ${wert}`);
  return wert as Cent;
}

export const euro = (wert: number): Cent => cent(Math.round(wert * 100));

/**
 * Liest einen Eurobetrag in deutscher oder technischer Schreibweise, z. B. „10.000,00“, „10000,5“ oder „8000.00“.
 * Liefert `undefined` bei mehrdeutigen oder ungültigen Eingaben, statt einen Wert zu erfinden.
 */
export function parseEuro(eingabe: string): Cent | undefined {
  const s = eingabe.replace(/\s|€|EUR/gi, '');
  let normiert: string;
  if (/^-?\d{1,3}(\.\d{3})*(,\d{1,2})?$/.test(s) || /^-?\d+(,\d{1,2})?$/.test(s)) {
    normiert = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+(\.\d{1,2})?$/.test(s)) {
    normiert = s;
  } else {
    return undefined;
  }
  const [ganz, nachkomma = ''] = normiert.replace('-', '').split('.');
  const betrag = Number(ganz) * 100 + Number(nachkomma.padEnd(2, '0'));
  return cent(normiert.startsWith('-') ? -betrag : betrag);
}

const format = new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR' });
export const formatEuro = (betrag: Cent): string => format.format(betrag / 100);

/** Geschäftsführungsfreigabe nötig, wenn die geplanten Gesamtkosten 10.000,00 € übersteigen (GR-REP-005, GR-REP-006). */
export const ueberFreigabegrenze = (geplanteGesamtkosten: Cent): boolean => geplanteGesamtkosten > FREIGABEGRENZE_CENT;

/**
 * Kostenabweichung: Mehrkosten über 20 % des Ausgangswerts, ganzzahlig gerechnet (GR-REP-024).
 * Genau 20 % ist keine Kostenabweichung.
 */
export const istKostenabweichung = (ausgangswert: Cent, mehrkosten: Cent): boolean =>
  mehrkosten * 100 > ausgangswert * KOSTENABWEICHUNG_SCHWELLE_PROZENT;
