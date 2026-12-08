/**
 * Statusmaschine (Statusmodell, GR-REP-016, GR-REP-018, GR-REP-022).
 * Der Status ändert sich ausschließlich über die Übergänge T-02 bis T-21;
 * eine allgemeine Funktion „Status setzen“ gibt es nicht.
 */

export const STATUS_WERTE = [
  'OFFEN',
  'ANGEBOTE_OFFEN',
  'ANGEBOT_AUSGEWAEHLT',
  'BEAUFTRAGT',
  'ERGEBNIS_PRUEFEN',
  'ABGESCHLOSSEN',
  'STORNIERT',
] as const;
export type Status = (typeof STATUS_WERTE)[number];

export const STATUS_BEZEICHNUNG: Record<Status, string> = {
  OFFEN: 'Offen',
  ANGEBOTE_OFFEN: 'Angebote offen',
  ANGEBOT_AUSGEWAEHLT: 'Angebot ausgewählt',
  BEAUFTRAGT: 'Beauftragt',
  ERGEBNIS_PRUEFEN: 'Ergebnis prüfen',
  ABGESCHLOSSEN: 'Abgeschlossen',
  STORNIERT: 'Storniert',
};

/** Aktive Status (Fachkontext, „Aktiver Vorgang“) in fachlicher Reihenfolge für die Wiederöffnungsobergrenze. */
export const AKTIVE_STATUS = [
  'OFFEN',
  'ANGEBOTE_OFFEN',
  'ANGEBOT_AUSGEWAEHLT',
  'BEAUFTRAGT',
  'ERGEBNIS_PRUEFEN',
] as const satisfies readonly Status[];
export type AktiverStatus = (typeof AKTIVE_STATUS)[number];

export const istAktiv = (s: Status): s is AktiverStatus => (AKTIVE_STATUS as readonly Status[]).includes(s);

/** T-01 ist die Anlage in Offen und kein Statuswechsel; die Statuswechsel sind T-02 bis T-21. */
export type AnlageId = 'T-01';

export const UEBERGAENGE = {
  'T-02': ['OFFEN', 'ERGEBNIS_PRUEFEN'],
  'T-03': ['OFFEN', 'ANGEBOTE_OFFEN'],
  'T-04': ['OFFEN', 'BEAUFTRAGT'],
  'T-05': ['ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT'],
  'T-06': ['BEAUFTRAGT', 'ERGEBNIS_PRUEFEN'],
  'T-07': ['ERGEBNIS_PRUEFEN', 'ABGESCHLOSSEN'],
  'T-08': ['ERGEBNIS_PRUEFEN', 'ANGEBOTE_OFFEN'],
  'T-09': ['ERGEBNIS_PRUEFEN', 'BEAUFTRAGT'],
  'T-10': ['OFFEN', 'STORNIERT'],
  'T-11': ['ANGEBOTE_OFFEN', 'STORNIERT'],
  'T-12': ['BEAUFTRAGT', 'STORNIERT'],
  'T-13': ['ERGEBNIS_PRUEFEN', 'STORNIERT'],
  'T-14': ['STORNIERT', 'OFFEN'],
  'T-15': ['STORNIERT', 'ANGEBOTE_OFFEN'],
  'T-16': ['STORNIERT', 'BEAUFTRAGT'],
  'T-17': ['STORNIERT', 'ERGEBNIS_PRUEFEN'],
  'T-18': ['ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT'],
  'T-19': ['ERGEBNIS_PRUEFEN', 'ANGEBOT_AUSGEWAEHLT'],
  'T-20': ['ANGEBOT_AUSGEWAEHLT', 'STORNIERT'],
  'T-21': ['STORNIERT', 'ANGEBOT_AUSGEWAEHLT'],
} as const satisfies Record<string, readonly [Status, Status]>;

export type UebergangId = keyof typeof UEBERGAENGE;
export const UEBERGANG_IDS = Object.keys(UEBERGAENGE) as UebergangId[];

/** Liefert den Übergang für ein Statuspaar oder `undefined`, wenn der Wechsel nicht vorgesehen ist. */
export function uebergangFuer(von: Status, nach: Status): UebergangId | undefined {
  return UEBERGANG_IDS.find((id) => UEBERGAENGE[id][0] === von && UEBERGAENGE[id][1] === nach);
}

export function zielVon(id: UebergangId): Status {
  return UEBERGAENGE[id][1];
}

export function ausgangVon(id: UebergangId): Status {
  return UEBERGAENGE[id][0];
}

/**
 * Zulässige Wiederöffnungsziele: alle aktiven Status bis höchstens zum Ausgangsstatus
 * der aktuellen Stornierung (GR-REP-022, Tabelle „Obergrenze bei Wiederöffnung“).
 * Fachliche Nachweise je Ziel prüfen die jeweiligen Befehle.
 */
export function wiederoeffnungsziele(ausgangsstatusDerStornierung: AktiverStatus): AktiverStatus[] {
  const grenze = AKTIVE_STATUS.indexOf(ausgangsstatusDerStornierung);
  return AKTIVE_STATUS.slice(0, grenze + 1);
}
