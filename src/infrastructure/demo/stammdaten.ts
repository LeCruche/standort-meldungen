/**
 * Vordefinierte Demodaten (Fachkontext, Zuständigkeitsmatrix; GR-ORG-003).
 * Keine realen Organisationsdaten. Es gibt keine Verwaltungsoberfläche dafür.
 */
import type { Rolle } from '../../domain/typen';

export const STANDORTE = [
  { id: 'NORD', name: 'Nord' },
  { id: 'SUED', name: 'Süd' },
  { id: 'WEST', name: 'West' },
] as const;

export const THEMENBEREICHE = [
  { id: 'HAUSTECHNIK', name: 'Haustechnik' },
  { id: 'IT', name: 'IT' },
  { id: 'BETRIEBSAUSSTATTUNG', name: 'Betriebsausstattung' },
] as const;

export const PERSONEN: readonly { id: string; anzeigename: string; rolle: Rolle }[] = [
  { id: 'clara-fink', anzeigename: 'Clara Fink', rolle: 'GESCHAEFTSFUEHRUNG' },
  { id: 'anna-berger', anzeigename: 'Anna Berger', rolle: 'VERANTWORTLICHE' },
  { id: 'david-kern', anzeigename: 'David Kern', rolle: 'VERANTWORTLICHE' },
  { id: 'lea-wolf', anzeigename: 'Lea Wolf', rolle: 'VERANTWORTLICHE' },
  { id: 'markus-leitner', anzeigename: 'Markus Leitner', rolle: 'VERANTWORTLICHE' },
  { id: 'eva-gruber', anzeigename: 'Eva Gruber', rolle: 'VERANTWORTLICHE' },
  { id: 'nora-weiss', anzeigename: 'Nora Weiss', rolle: 'VERANTWORTLICHE' },
];

/** Zuständigkeitsmatrix: Standort × Themenbereich → genau eine Verantwortliche. */
export const ZUSTAENDIGKEITEN = [
  { standortId: 'NORD', themenbereichId: 'HAUSTECHNIK', personId: 'anna-berger' },
  { standortId: 'NORD', themenbereichId: 'IT', personId: 'david-kern' },
  { standortId: 'NORD', themenbereichId: 'BETRIEBSAUSSTATTUNG', personId: 'lea-wolf' },
  { standortId: 'SUED', themenbereichId: 'HAUSTECHNIK', personId: 'markus-leitner' },
  { standortId: 'SUED', themenbereichId: 'IT', personId: 'david-kern' },
  { standortId: 'SUED', themenbereichId: 'BETRIEBSAUSSTATTUNG', personId: 'eva-gruber' },
  { standortId: 'WEST', themenbereichId: 'HAUSTECHNIK', personId: 'anna-berger' },
  { standortId: 'WEST', themenbereichId: 'IT', personId: 'nora-weiss' },
  { standortId: 'WEST', themenbereichId: 'BETRIEBSAUSSTATTUNG', personId: 'eva-gruber' },
] as const;
