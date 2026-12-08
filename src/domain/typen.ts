/** Fachliche Grundtypen. Geschlossene Union-Typen statt freier Strings (TE-01). */

export const ROLLEN = ['GESCHAEFTSFUEHRUNG', 'VERANTWORTLICHE'] as const;
export type Rolle = (typeof ROLLEN)[number];

export const ROLLEN_BEZEICHNUNG: Record<Rolle, string> = {
  GESCHAEFTSFUEHRUNG: 'Geschäftsführung',
  VERANTWORTLICHE: 'Verantwortliche',
};

/** Die handelnde Demo-Person mit ihrer Rolle zum Zeitpunkt der Handlung (GR-ORG-003). */
export interface Akteur {
  readonly personId: string;
  readonly anzeigename: string;
  readonly rolle: Rolle;
}

/** Herkunft einer Aktion: manuelle Handlung oder Übernahme aus Meldungen (GR-HIST-001). */
export const HERKUENFTE = ['MANUELL', 'MELDUNG'] as const;
export type Herkunft = (typeof HERKUENFTE)[number];

/** Ablehnungsgründe abgelehnter Befehle. Abgelehnte Befehle ändern nichts (Plan 5.1). */
export const ABLEHNUNGSGRUENDE = {
  KEINE_BERECHTIGUNG: 'Diese Aktion ist für Sie nicht zulässig.',
  NICHT_GEFUNDEN: 'Der Vorgang wurde nicht gefunden.',
  VERALTET: 'Der Vorgang wurde inzwischen geändert. Bitte laden Sie die Seite neu.',
  PFLICHTANGABE_FEHLT: 'Eine Pflichtangabe fehlt.',
  UNGUELTIGER_UEBERGANG: 'Dieser Statuswechsel ist im aktuellen Status nicht vorgesehen.',
  ZUSTAENDIGKEIT_UNKLAR: 'Für diese Kombination aus Standort und Themenbereich ist keine Zuständigkeit festgelegt.',
  UNGUELTIGE_EINGABE: 'Eine Angabe ist ungültig.',
  IM_STATUS_NICHT_MOEGLICH: 'Diese Aktion ist im aktuellen Status des Vorgangs nicht möglich.',
  SCHRITT_UNBEKANNT: 'Der Reparaturschritt gehört nicht zu diesem Vorgang.',
  NICHT_AKTUELLER_SCHRITT: 'Angebote früherer Schritte werden nicht mehr bewertet.',
  ANGEBOT_ABGELEHNT: 'Das Angebot ist bereits abgelehnt; die Bewertung ist abgeschlossen.',
  ABLEHNUNG_NUR_UNGEEIGNET: 'Abgelehnt werden kann nur ein als ungeeignet bewertetes Angebot, und nur mit Begründung.',
} as const;
export type Ablehnungsgrund = keyof typeof ABLEHNUNGSGRUENDE;

export type Ergebnis<T> =
  | { readonly ok: true; readonly wert: T }
  | { readonly ok: false; readonly grund: Ablehnungsgrund; readonly hinweis?: string };

export const erfolg = <T>(wert: T): Ergebnis<T> => ({ ok: true, wert });
export const ablehnung = (grund: Ablehnungsgrund, hinweis?: string): Ergebnis<never> =>
  hinweis === undefined ? { ok: false, grund } : { ok: false, grund, hinweis };
