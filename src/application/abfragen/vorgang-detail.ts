/** Lesemodell der Detailansicht: Vorgang, Schritte und Angebote, nur über die Sichtbarkeitsfunktion. */
import { asc, eq } from 'drizzle-orm';
import type { Angebotsherkunft, Bewertung } from '../../domain/angebot';
import { darfVorgangBearbeiten } from '../../domain/rechte';
import type { Akteur } from '../../domain/typen';
import { angebot, angefragterAnbieter, reparaturschritt } from '../../infrastructure/db/schema';
import type { Kontext } from '../kontext';
import { vorgangFuer, type VorgangListeneintrag } from './sichtbarkeit';

export interface AngebotLesemodell {
  readonly id: string;
  readonly referenz: string;
  readonly anbieter: string;
  readonly anbieterMail: string;
  readonly leistungsumfang: string;
  readonly betragCent: number;
  readonly herkunft: Angebotsherkunft;
  readonly eingangAm: Date;
  readonly erfasstAm: Date;
  readonly bewertung: Bewertung;
  readonly abgelehnt: boolean;
  readonly ablehnungsgrund: string | null;
}

export interface SchrittLesemodell {
  readonly id: string;
  readonly nummer: number;
  readonly leistungsbeschreibung: string;
  readonly istAktuell: boolean;
  readonly angefragteAnbieter: readonly { anbieter: string; anbieterMail: string; erfasstAm: Date }[];
  readonly angebote: readonly AngebotLesemodell[];
}

export interface VorgangDetail {
  readonly vorgang: VorgangListeneintrag;
  readonly schritte: readonly SchrittLesemodell[];
  /** Darf der Akteur operative Befehle ausführen? Die Oberfläche blendet Aktionen nur zusätzlich aus. */
  readonly darfBearbeiten: boolean;
}

export async function vorgangDetail(kontext: Kontext, akteur: Akteur, referenz: string): Promise<VorgangDetail | undefined> {
  const v = await vorgangFuer(kontext, akteur, referenz);
  if (!v) return undefined;
  const [schritte, angebote, angefragte] = await Promise.all([
    kontext.db.select().from(reparaturschritt).where(eq(reparaturschritt.vorgangId, v.id)).orderBy(asc(reparaturschritt.nummer)),
    kontext.db.select().from(angebot).where(eq(angebot.vorgangId, v.id)).orderBy(asc(angebot.erfasstAm), asc(angebot.referenz)),
    kontext.db
      .select()
      .from(angefragterAnbieter)
      .where(eq(angefragterAnbieter.vorgangId, v.id))
      .orderBy(asc(angefragterAnbieter.erfasstAm)),
  ]);
  const hoechste = Math.max(...schritte.map((s) => s.nummer));
  return {
    vorgang: v,
    darfBearbeiten: darfVorgangBearbeiten(akteur, v),
    schritte: schritte.map((s) => ({
      id: s.id,
      nummer: s.nummer,
      leistungsbeschreibung: s.leistungsbeschreibung,
      istAktuell: s.nummer === hoechste,
      angefragteAnbieter: angefragte
        .filter((a) => a.schrittId === s.id)
        .map((a) => ({ anbieter: a.anbieter, anbieterMail: a.anbieterMail, erfasstAm: a.erfasstAm })),
      angebote: angebote
        .filter((a) => a.schrittId === s.id)
        .map((a) => ({
          id: a.id,
          referenz: a.referenz,
          anbieter: a.anbieter,
          anbieterMail: a.anbieterMail,
          leistungsumfang: a.leistungsumfang,
          betragCent: a.betragCent,
          herkunft: a.herkunft as Angebotsherkunft,
          eingangAm: a.eingangAm,
          erfasstAm: a.erfasstAm,
          bewertung: a.bewertung as Bewertung,
          abgelehnt: a.abgelehnt,
          ablehnungsgrund: a.ablehnungsgrund,
        })),
    })),
  };
}
