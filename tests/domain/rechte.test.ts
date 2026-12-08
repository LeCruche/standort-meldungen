import { describe, expect, test } from 'vitest';
import {
  darfFreigabeEntscheiden,
  darfImportStarten,
  darfKlaerungsfallUebernehmen,
  darfKlaerungsfallUebertragen,
  darfVorgangBearbeiten,
  darfVorgangLesen,
  zustaendigePerson,
} from '../../src/domain/rechte';
import type { Akteur } from '../../src/domain/typen';
import { ZUSTAENDIGKEITEN } from '../../src/infrastructure/demo/stammdaten';

const anna: Akteur = { personId: 'anna-berger', anzeigename: 'Anna Berger', rolle: 'VERANTWORTLICHE' };
const david: Akteur = { personId: 'david-kern', anzeigename: 'David Kern', rolle: 'VERANTWORTLICHE' };
const clara: Akteur = { personId: 'clara-fink', anzeigename: 'Clara Fink', rolle: 'GESCHAEFTSFUEHRUNG' };
const matrix = [...ZUSTAENDIGKEITEN];

describe('Zuständigkeitsmatrix (Fachkontext, GR-ORG-002)', () => {
  test.each([
    ['NORD', 'HAUSTECHNIK', 'anna-berger'],
    ['NORD', 'IT', 'david-kern'],
    ['NORD', 'BETRIEBSAUSSTATTUNG', 'lea-wolf'],
    ['SUED', 'HAUSTECHNIK', 'markus-leitner'],
    ['SUED', 'IT', 'david-kern'],
    ['SUED', 'BETRIEBSAUSSTATTUNG', 'eva-gruber'],
    ['WEST', 'HAUSTECHNIK', 'anna-berger'],
    ['WEST', 'IT', 'nora-weiss'],
    ['WEST', 'BETRIEBSAUSSTATTUNG', 'eva-gruber'],
  ])('%s / %s → %s', (standort, thema, person) => {
    expect(zustaendigePerson(matrix, standort, thema)).toBe(person);
  });

  test('unbekannte Kombination erfindet keine Person', () => {
    expect(zustaendigePerson(matrix, 'NORD', 'UNBEKANNT')).toBeUndefined();
  });
});

describe('Lesen und Bearbeiten (GR-ORG-001)', () => {
  const annasVorgang = { verantwortlichId: 'anna-berger' };
  test('Verantwortliche lesen und bearbeiten nur eigene Vorgänge', () => {
    expect(darfVorgangLesen(anna, annasVorgang)).toBe(true);
    expect(darfVorgangBearbeiten(anna, annasVorgang)).toBe(true);
    expect(darfVorgangLesen(david, annasVorgang)).toBe(false);
    expect(darfVorgangBearbeiten(david, annasVorgang)).toBe(false);
  });
  test('Geschäftsführung liest alles, bearbeitet nichts operativ', () => {
    expect(darfVorgangLesen(clara, annasVorgang)).toBe(true);
    expect(darfVorgangBearbeiten(clara, annasVorgang)).toBe(false);
  });
  test('nur die Geschäftsführung entscheidet Freigaben', () => {
    expect(darfFreigabeEntscheiden(clara)).toBe(true);
    expect(darfFreigabeEntscheiden(anna)).toBe(false);
  });
  test('die Geschäftsführung startet keine Importe (TK-03)', () => {
    expect(darfImportStarten(clara)).toBe(false);
    expect(darfImportStarten(anna)).toBe(true);
  });
});

describe('Klärungsfälle (GR-ORG-005)', () => {
  test('Übernahme nur durch Verantwortliche mit Zuständigkeit am Standort', () => {
    expect(darfKlaerungsfallUebernehmen(anna, matrix, 'NORD')).toBe(true);
    expect(darfKlaerungsfallUebernehmen(anna, matrix, 'WEST')).toBe(true);
    expect(darfKlaerungsfallUebernehmen(anna, matrix, 'SUED')).toBe(false);
    expect(darfKlaerungsfallUebernehmen(clara, matrix, 'NORD')).toBe(false);
  });
  test('Übertragung nur durch die Geschäftsführung an Verantwortliche des Standorts', () => {
    expect(darfKlaerungsfallUebertragen(clara, matrix, 'SUED', 'markus-leitner')).toBe(true);
    expect(darfKlaerungsfallUebertragen(clara, matrix, 'SUED', 'anna-berger')).toBe(false);
    expect(darfKlaerungsfallUebertragen(clara, matrix, 'SUED', 'clara-fink')).toBe(false);
    expect(darfKlaerungsfallUebertragen(anna, matrix, 'NORD', 'anna-berger')).toBe(false);
  });
});
