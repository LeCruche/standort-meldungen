import { redirect } from 'next/navigation';
import type { Ergebnis } from '@/domain/typen';

/** Versionsfeld und Anfragekennung jeder Formularabsendung (Plan 3, Grundsatz 5). */
export function absendung(formular: FormData): { version?: number; anfrageKennung?: string } {
  const version = Number(formular.get('version'));
  const kennung = String(formular.get('anfrage') ?? '');
  return {
    ...(Number.isInteger(version) && version > 0 ? { version } : {}),
    ...(/^[0-9a-f-]{36}$/.test(kennung) ? { anfrageKennung: kennung } : {}),
  };
}

export const text = (formular: FormData, feld: string): string => String(formular.get(feld) ?? '').trim();

/** Leitet nach einem Befehl zurück und überträgt Erfolg oder Ablehnungsgrund. */
export function zurueck(pfad: string, ergebnis: Ergebnis<unknown>, erfolgstext: string): never {
  const p = new URLSearchParams();
  if (ergebnis.ok) p.set('erledigt', erfolgstext);
  else {
    p.set('fehler', ergebnis.grund);
    if (ergebnis.hinweis) p.set('hinweis', ergebnis.hinweis);
  }
  redirect(`${pfad}?${p.toString()}`);
}
