/**
 * Feldgenaue Änderungen für die Historie (GR-HIST-001). Reine Funktionen;
 * die Unit of Work schreibt das Ergebnis zusammen mit der Änderung.
 */

/** JSON-fähiger Historienwert. Datumswerte werden als ISO-Zeichenkette gespeichert. */
export type HistorienWert = string | number | boolean | null | HistorienWert[] | { [k: string]: HistorienWert };

export interface FeldAenderung {
  readonly feld: string;
  readonly alt: HistorienWert;
  readonly neu: HistorienWert;
}

export function normiere(wert: unknown): HistorienWert {
  if (wert === undefined || wert === null) return null;
  if (wert instanceof Date) return wert.toISOString();
  if (Array.isArray(wert)) return wert.map(normiere);
  if (typeof wert === 'object') {
    const aus: { [k: string]: HistorienWert } = {};
    for (const [k, v] of Object.entries(wert as Record<string, unknown>)) aus[k] = normiere(v);
    return aus;
  }
  if (typeof wert === 'string' || typeof wert === 'number' || typeof wert === 'boolean') return wert;
  throw new TypeError(`Nicht speicherbarer Historienwert: ${typeof wert}`);
}

const gleich = (a: HistorienWert, b: HistorienWert): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * Vergleicht den bisherigen Stand mit einer Teiländerung und liefert nur tatsächlich geänderte Felder.
 * Felder, die nicht in `aenderung` stehen, bleiben unberührt.
 */
export function feldAenderungen(
  alt: Readonly<Record<string, unknown>>,
  aenderung: Readonly<Record<string, unknown>>,
): FeldAenderung[] {
  const ergebnis: FeldAenderung[] = [];
  for (const [feld, neuRoh] of Object.entries(aenderung)) {
    if (neuRoh === undefined) continue;
    const a = normiere(alt[feld]);
    const n = normiere(neuRoh);
    if (!gleich(a, n)) ergebnis.push({ feld, alt: a, neu: n });
  }
  return ergebnis;
}

/** Anlage: jedes gesetzte Feld erscheint mit leerem altem Wert. */
export function anlageAenderungen(werte: Readonly<Record<string, unknown>>, ohne: readonly string[] = []): FeldAenderung[] {
  return Object.entries(werte)
    .filter(([feld, v]) => v !== undefined && v !== null && !ohne.includes(feld))
    .map(([feld, v]) => ({ feld, alt: null, neu: normiere(v) }));
}
