'use server';

import { notFound, redirect } from 'next/navigation';
import { angebotAblehnen, angebotBewerten, angebotErfassen } from '@/application/befehle/angebot';
import { angeboteAnfordern, vorgangAnlegen } from '@/application/befehle/vorgang';
import { standardKontext } from '@/application/kontext';
import type { Bewertung, Eingangsweg } from '@/domain/angebot';
import { parseEuro } from '@/domain/betrag';
import { aktuellerAkteur } from '../_komponenten/akteur';
import { absendung, text, zurueck } from '../_komponenten/formular';
import { wienerOrtszeitZuUtc } from '../_komponenten/format';

async function akteur() {
  const a = await aktuellerAkteur();
  if (!a) notFound();
  return a;
}

const detail = (formular: FormData) => `/vorgaenge/${encodeURIComponent(text(formular, 'referenz'))}`;

export async function vorgangAnlegenAktion(formular: FormData): Promise<void> {
  const [standortId, themenbereichId] = text(formular, 'zustaendigkeit').split('/');
  const e = await vorgangAnlegen(
    standardKontext(),
    await akteur(),
    {
      ...(standortId ? { standortId } : {}),
      ...(themenbereichId ? { themenbereichId } : {}),
      beschreibung: text(formular, 'beschreibung'),
    },
    absendung(formular),
  );
  if (e.ok) redirect(`/vorgaenge/${e.wert.referenz}?erledigt=${encodeURIComponent(`Vorgang ${e.wert.referenz} angelegt`)}`);
  zurueck('/vorgaenge/neu', e, '');
}

export async function angeboteAnfordernAktion(formular: FormData): Promise<void> {
  const e = await angeboteAnfordern(standardKontext(), await akteur(), {
    vorgangId: text(formular, 'vorgangId'),
    hinweis: text(formular, 'hinweis'),
    ...absendung(formular),
  });
  zurueck(detail(formular), e, 'Angebotsanforderung dokumentiert');
}

export async function angebotErfassenAktion(formular: FormData): Promise<void> {
  const betrag = parseEuro(text(formular, 'betrag'));
  const eingangAm = wienerOrtszeitZuUtc(text(formular, 'eingangAm'));
  const schritt = Number(text(formular, 'schrittNummer'));
  const e = await angebotErfassen(standardKontext(), await akteur(), {
    vorgangId: text(formular, 'vorgangId'),
    ...(Number.isInteger(schritt) && schritt > 0 ? { schrittNummer: schritt } : {}),
    referenz: text(formular, 'angebotsreferenz'),
    anbieter: text(formular, 'anbieter'),
    anbieterMail: text(formular, 'anbieterMail'),
    leistungsumfang: text(formular, 'leistungsumfang'),
    ...(betrag !== undefined ? { betrag } : {}),
    ...(text(formular, 'eingangsweg') ? { eingangsweg: text(formular, 'eingangsweg') as Eingangsweg } : {}),
    ...(eingangAm ? { eingangAm } : {}),
    ...absendung(formular),
  });
  zurueck(detail(formular), e, e.ok ? `Angebot ${e.wert.referenz} erfasst` : '');
}

export async function angebotBewertenAktion(formular: FormData): Promise<void> {
  const e = await angebotBewerten(standardKontext(), await akteur(), {
    angebotId: text(formular, 'angebotId'),
    bewertung: text(formular, 'bewertung') as Bewertung,
    ...absendung(formular),
  });
  zurueck(detail(formular), e, 'Bewertung gespeichert');
}

export async function angebotAblehnenAktion(formular: FormData): Promise<void> {
  const e = await angebotAblehnen(standardKontext(), await akteur(), {
    angebotId: text(formular, 'angebotId'),
    grund: text(formular, 'grund'),
    ...absendung(formular),
  });
  zurueck(detail(formular), e, 'Angebot abgelehnt');
}
