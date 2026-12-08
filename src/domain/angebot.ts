/**
 * Angebote (GR-REP-003, GR-REP-009, TK-01). Reine Prüfungen ohne I/O.
 */
import type { Cent } from './betrag';
import type { Status } from './status';
import { ablehnung, erfolg, type Ergebnis } from './typen';

export const BEWERTUNGEN = ['UNGEPRUEFT', 'GEEIGNET', 'UNGEEIGNET'] as const;
export type Bewertung = (typeof BEWERTUNGEN)[number];
export const BEWERTUNG_BEZEICHNUNG: Record<Bewertung, string> = {
  UNGEPRUEFT: 'Ungeprüft',
  GEEIGNET: 'Geeignet',
  UNGEEIGNET: 'Ungeeignet',
};

/** Externer Eingangsweg: Angebote entstehen außerhalb der Plattform (GR-REP-009). */
export const EINGANGSWEGE = ['MAIL', 'TELEFON', 'DATEI', 'SONSTIGES'] as const;
export type Eingangsweg = (typeof EINGANGSWEGE)[number];
export const EINGANGSWEG_BEZEICHNUNG: Record<Eingangsweg, string> = {
  MAIL: 'E-Mail',
  TELEFON: 'Telefon',
  DATEI: 'Datei',
  SONSTIGES: 'Sonstiges',
};

const MAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/;
export const istMailadresse = (s: string): boolean => MAIL.test(s.trim());

export interface Angebotsdaten {
  readonly anbieter: string;
  readonly anbieterMail: string;
  readonly leistungsumfang: string;
  readonly betrag: Cent;
  readonly eingangsweg: Eingangsweg;
  readonly eingangAm: Date;
}

/**
 * Pflichtangaben eines Angebots (Datenmodell, „Angebot“). Die Anbieter-Mailadresse ist Pflicht (TK-01);
 * der Eingang darf nicht in der Zukunft liegen.
 */
export function angebotsdatenPruefen(d: Partial<Angebotsdaten>, jetzt: Date): Ergebnis<Angebotsdaten> {
  const fehlend = [
    !d.anbieter?.trim() && 'Anbieter',
    !d.anbieterMail?.trim() && 'Anbieter-Mailadresse',
    !d.leistungsumfang?.trim() && 'Leistungsumfang',
    d.betrag === undefined && 'Bruttobetrag',
    !d.eingangsweg && 'Eingangsweg',
    !d.eingangAm && 'Eingangszeitpunkt',
  ].filter(Boolean);
  if (fehlend.length > 0) return ablehnung('PFLICHTANGABE_FEHLT', fehlend.join(', '));
  if (!istMailadresse(d.anbieterMail!)) return ablehnung('UNGUELTIGE_EINGABE', 'Anbieter-Mailadresse');
  if (d.betrag! < 0) return ablehnung('UNGUELTIGE_EINGABE', 'Bruttobetrag darf nicht negativ sein');
  if (!(EINGANGSWEGE as readonly string[]).includes(d.eingangsweg!)) return ablehnung('UNGUELTIGE_EINGABE', 'Eingangsweg');
  if (d.eingangAm!.getTime() > jetzt.getTime()) {
    return ablehnung('UNGUELTIGE_EINGABE', 'Eingangszeitpunkt liegt in der Zukunft');
  }
  return erfolg({
    anbieter: d.anbieter!.trim(),
    anbieterMail: d.anbieterMail!.trim().toLowerCase(),
    leistungsumfang: d.leistungsumfang!.trim(),
    betrag: d.betrag!,
    eingangsweg: d.eingangsweg!,
    eingangAm: d.eingangAm!,
  });
}

/**
 * Angebote können in allen aktiven Status erfasst werden. Nach Beauftragung des Schritts bleiben sie
 * „Ungeprüft“ und werden nicht einbezogen (GR-REP-009). Abgeschlossene und stornierte Vorgänge nehmen keine
 * operativen Änderungen an; ein stornierter Vorgang wird dafür zuerst wieder geöffnet.
 */
export const angebotErfassbar = (status: Status): boolean => status !== 'ABGESCHLOSSEN' && status !== 'STORNIERT';

/** Angebote anfordern: aus Offen mit T-03, in Angebote offen ohne Statuswechsel. */
export const angeboteAnforderbar = (status: Status): boolean => status === 'OFFEN' || status === 'ANGEBOTE_OFFEN';

export interface Bewertungslage {
  readonly status: Status;
  readonly istAktuellerSchritt: boolean;
  /** Feste Auswahl oder Auftrag im Schritt: Dann werden weitere Angebote nicht mehr einbezogen (GR-REP-007, GR-REP-009). */
  readonly schrittGesperrt: boolean;
  readonly abgelehnt: boolean;
}

/** Bewertung ist möglich, solange über den aktuellen Schritt noch nicht fest entschieden ist (GR-REP-003). */
export function bewertungPruefen(lage: Bewertungslage): Ergebnis<null> {
  if (lage.status !== 'ANGEBOTE_OFFEN' && lage.status !== 'ERGEBNIS_PRUEFEN') return ablehnung('IM_STATUS_NICHT_MOEGLICH');
  if (!lage.istAktuellerSchritt) return ablehnung('NICHT_AKTUELLER_SCHRITT');
  if (lage.schrittGesperrt) return ablehnung('IM_STATUS_NICHT_MOEGLICH', 'Für diesen Schritt ist bereits entschieden');
  if (lage.abgelehnt) return ablehnung('ANGEBOT_ABGELEHNT');
  return erfolg(null);
}

/** Ablehnung nur bei „Ungeeignet“ und mit Begründung (GR-REP-003). */
export function ablehnungPruefen(lage: Bewertungslage & { bewertung: Bewertung; grund: string }): Ergebnis<null> {
  const basis = bewertungPruefen(lage);
  if (!basis.ok) return basis;
  if (lage.bewertung !== 'UNGEEIGNET' || !lage.grund.trim()) return ablehnung('ABLEHNUNG_NUR_UNGEEIGNET');
  return erfolg(null);
}
