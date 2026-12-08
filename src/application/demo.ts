/**
 * Demo-Funktionen außerhalb der Fachlichkeit: Demo-Uhr stellen und Demo zurücksetzen.
 * Sie erzeugen keine fachlichen Historieneinträge.
 */
import { DemoUhr } from '../infrastructure/uhr';
import { demoZuruecksetzen } from '../infrastructure/demo/seed';
import type { Kontext } from './kontext';

export async function demoUhrStellen(kontext: Kontext, bezug: Date | null): Promise<void> {
  await new DemoUhr(kontext.db).stellen(bezug);
}

export async function demoZeit(kontext: Kontext): Promise<Date> {
  return kontext.uhr.jetzt();
}

export async function demoNeuStarten(kontext: Kontext): Promise<void> {
  await kontext.db.transaction(async (tx) => demoZuruecksetzen(tx));
}
