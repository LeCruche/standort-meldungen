import type { Uhr } from '../domain/uhr';
import { standardDatenbank, type Datenbank } from '../infrastructure/db/verbindung';
import { DemoUhr } from '../infrastructure/uhr';

/** Abhängigkeiten der Befehle und Abfragen. Tests übergeben eigene Datenbank und feste Uhr. */
export interface Kontext {
  readonly db: Datenbank;
  readonly uhr: Uhr;
}

let standard: Kontext | undefined;

export function standardKontext(): Kontext {
  if (!standard) {
    const db = standardDatenbank();
    standard = { db, uhr: new DemoUhr(db) };
  }
  return standard;
}
