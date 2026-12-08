import { cookies } from 'next/headers';
import { akteurAufloesen } from '@/application/abfragen/organisation';
import { standardKontext } from '@/application/kontext';
import type { Akteur } from '@/domain/typen';

export const PERSONEN_COOKIE = 'demo_person';

/**
 * Die in der Kopfzeile gewählte Demo-Person, serverseitig bei jeder Anfrage aufgelöst (Plan 5.6).
 * Keine Anmeldung: Die Personenwahl simuliert nur Person und Rolle (GR-ORG-003).
 */
export async function aktuellerAkteur(): Promise<Akteur | undefined> {
  const id = (await cookies()).get(PERSONEN_COOKIE)?.value;
  return akteurAufloesen(standardKontext(), id);
}
