/**
 * Rechte als reine Funktionen (GR-ORG-001, GR-ORG-002, GR-ORG-005, Plan 5.6).
 * Die Anwendung prüft sie serverseitig bei jeder Abfrage und jedem Befehl.
 */
import type { Akteur } from './typen';

export interface VorgangsZuordnung {
  readonly verantwortlichId: string;
}

export interface Zustaendigkeit {
  readonly standortId: string;
  readonly themenbereichId: string;
  readonly personId: string;
}

/** Lesen: Geschäftsführung alles, Verantwortliche nur eigene Vorgänge. */
export function darfVorgangLesen(akteur: Akteur, vorgang: VorgangsZuordnung): boolean {
  return akteur.rolle === 'GESCHAEFTSFUEHRUNG' || vorgang.verantwortlichId === akteur.personId;
}

/** Operative Befehle: ausschließlich die dem Vorgang zugeordnete verantwortliche Person. */
export function darfVorgangBearbeiten(akteur: Akteur, vorgang: VorgangsZuordnung): boolean {
  return akteur.rolle === 'VERANTWORTLICHE' && vorgang.verantwortlichId === akteur.personId;
}

/** Freigabeentscheidungen trifft ausschließlich die Geschäftsführung. */
export const darfFreigabeEntscheiden = (akteur: Akteur): boolean => akteur.rolle === 'GESCHAEFTSFUEHRUNG';

/** Importe starten und übernehmen nur Verantwortliche; die Geschäftsführung startet keine Importe (TK-03). */
export const darfImportStarten = (akteur: Akteur): boolean => akteur.rolle === 'VERANTWORTLICHE';

/**
 * Zuständigkeit aus der Matrix (GR-ORG-002). Liefert `undefined`, wenn die Kombination nicht
 * eindeutig belegt ist; dann wird keine Person erfunden.
 */
export function zustaendigePerson(
  matrix: readonly Zustaendigkeit[],
  standortId: string,
  themenbereichId: string,
): string | undefined {
  const treffer = matrix.filter((z) => z.standortId === standortId && z.themenbereichId === themenbereichId);
  return treffer.length === 1 ? treffer[0]!.personId : undefined;
}

/** Hat die Person mindestens eine Zuständigkeit an diesem Standort? Voraussetzung für Klärungsfälle (GR-ORG-005). */
export function hatZustaendigkeitAmStandort(
  matrix: readonly Zustaendigkeit[],
  personId: string,
  standortId: string,
): boolean {
  return matrix.some((z) => z.personId === personId && z.standortId === standortId);
}

/** Klärungsfall zu sich nehmen: Verantwortliche mit Zuständigkeit am Standort des Falls. */
export function darfKlaerungsfallUebernehmen(
  akteur: Akteur,
  matrix: readonly Zustaendigkeit[],
  standortId: string,
): boolean {
  return akteur.rolle === 'VERANTWORTLICHE' && hatZustaendigkeitAmStandort(matrix, akteur.personId, standortId);
}

/** Klärungsfall übertragen: nur die Geschäftsführung, nur an Verantwortliche mit Zuständigkeit am Standort. */
export function darfKlaerungsfallUebertragen(
  akteur: Akteur,
  matrix: readonly Zustaendigkeit[],
  standortId: string,
  zielPersonId: string,
): boolean {
  return akteur.rolle === 'GESCHAEFTSFUEHRUNG' && hatZustaendigkeitAmStandort(matrix, zielPersonId, standortId);
}
