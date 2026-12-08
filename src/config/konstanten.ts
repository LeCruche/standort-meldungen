/**
 * Fachliche Konstanten. Änderungen hier ändern fachliches Verhalten und müssen
 * in der Spezifikation nachgezogen werden (Umsetzungsplan, Abschnitt 13).
 */

/** Freigabegrenze in Cent: bis einschließlich 10.000,00 € genügt die Verantwortlichenfreigabe (GR-REP-005, TE-05). */
export const FREIGABEGRENZE_CENT = 1_000_000;

/** Mehrkosten über diesem Prozentsatz des Ausgangswerts erscheinen in der Kostenabweichungsliste (GR-REP-024). */
export const KOSTENABWEICHUNG_SCHWELLE_PROZENT = 20;

/** Anzeigezeitzone; gespeichert wird in UTC (TE-06). */
export const ANZEIGE_ZEITZONE = 'Europe/Vienna';
