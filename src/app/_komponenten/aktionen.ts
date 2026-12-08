'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { akteurAufloesen } from '@/application/abfragen/organisation';
import { demoNeuStarten, demoUhrStellen } from '@/application/demo';
import { standardKontext } from '@/application/kontext';
import { PERSONEN_COOKIE } from './akteur';
import { wienerOrtszeitZuUtc } from './format';

export async function personWaehlen(formular: FormData): Promise<void> {
  const id = String(formular.get('person') ?? '');
  const akteur = await akteurAufloesen(standardKontext(), id);
  const speicher = await cookies();
  if (akteur) {
    speicher.set(PERSONEN_COOKIE, akteur.personId, { httpOnly: true, sameSite: 'lax', path: '/' });
  } else {
    speicher.delete(PERSONEN_COOKIE);
  }
  redirect('/');
}

export async function demoUhrSetzen(formular: FormData): Promise<void> {
  const eingabe = String(formular.get('zeit') ?? '');
  const zeit = formular.get('aktion') === 'system' ? null : wienerOrtszeitZuUtc(eingabe);
  if (zeit !== undefined) await demoUhrStellen(standardKontext(), zeit);
  redirect('/demo');
}

export async function demoZuruecksetzen(formular: FormData): Promise<void> {
  if (formular.get('bestaetigung') !== 'zuruecksetzen') redirect('/demo?fehler=bestaetigung');
  await demoNeuStarten(standardKontext());
  redirect('/demo?erledigt=1');
}
