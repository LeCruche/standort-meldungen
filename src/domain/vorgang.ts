/**
 * Vorgangsanlage (GR-REP-001, GR-ORG-002, T-01). Reine Prüfung ohne I/O.
 */
import { zustaendigePerson, type Zustaendigkeit } from './rechte';
import { ablehnung, erfolg, type Akteur, type Ergebnis } from './typen';

export interface Anlagedaten {
  readonly standortId: string;
  readonly themenbereichId: string;
  readonly beschreibung: string;
}

/**
 * Manuelle Anlage: Standort, Themenbereich und Beschreibung sind Pflicht. Die Matrix bestimmt die Zuständigkeit;
 * anlegen darf nur die zuständige Verantwortliche selbst (Plan 5.1). Unvollständige Anlagen werden nicht übernommen.
 */
export function anlagePruefen(
  akteur: Akteur,
  matrix: readonly Zustaendigkeit[],
  daten: Partial<Anlagedaten>,
): Ergebnis<Anlagedaten & { verantwortlichId: string }> {
  if (akteur.rolle !== 'VERANTWORTLICHE') return ablehnung('KEINE_BERECHTIGUNG');
  const fehlend = [
    !daten.standortId && 'Standort',
    !daten.themenbereichId && 'Themenbereich',
    !daten.beschreibung?.trim() && 'Beschreibung',
  ].filter(Boolean);
  if (fehlend.length > 0) return ablehnung('PFLICHTANGABE_FEHLT', fehlend.join(', '));
  const verantwortlichId = zustaendigePerson(matrix, daten.standortId!, daten.themenbereichId!);
  if (!verantwortlichId) return ablehnung('ZUSTAENDIGKEIT_UNKLAR');
  if (verantwortlichId !== akteur.personId) {
    return ablehnung('KEINE_BERECHTIGUNG', 'Für diese Kombination ist eine andere Person zuständig');
  }
  return erfolg({
    standortId: daten.standortId!,
    themenbereichId: daten.themenbereichId!,
    beschreibung: daten.beschreibung!.trim(),
    verantwortlichId,
  });
}
