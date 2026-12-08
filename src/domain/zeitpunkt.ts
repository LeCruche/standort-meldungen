/**
 * Unsichere fachliche Zeitpunkte (TE-06, GR-REP-021, GR-HIST-001).
 * Unsicherheit wird ausdrücklich gespeichert und nie durch eine Annahme ersetzt.
 */

export const KENNTNISSTAENDE = ['BELEGT', 'ANGEGEBEN', 'NICHT_VOLLSTAENDIG_GEPRUEFT'] as const;
export type Kenntnisstand = (typeof KENNTNISSTAENDE)[number];

export type UnsichererZeitpunkt =
  | { readonly art: 'EXAKT'; readonly zeit: Date; readonly kenntnisstand: Kenntnisstand }
  | { readonly art: 'ZEITRAUM'; readonly von: Date; readonly bis: Date; readonly kenntnisstand: Kenntnisstand }
  | { readonly art: 'UNBEKANNT'; readonly kenntnisstand: Kenntnisstand };

/** Dreiwertiges Vergleichsergebnis: Bei Unsicherheit wird „UNKLAR“ geliefert, nicht geraten. */
export type Wahrheitswert = 'JA' | 'NEIN' | 'UNKLAR';

export const exakt = (zeit: Date, kenntnisstand: Kenntnisstand = 'BELEGT'): UnsichererZeitpunkt => ({
  art: 'EXAKT',
  zeit,
  kenntnisstand,
});

export function zeitraum(von: Date, bis: Date, kenntnisstand: Kenntnisstand = 'BELEGT'): UnsichererZeitpunkt {
  if (von.getTime() > bis.getTime()) throw new RangeError('Zeitraum: Beginn liegt nach dem Ende');
  return { art: 'ZEITRAUM', von, bis, kenntnisstand };
}

export const unbekannt = (kenntnisstand: Kenntnisstand = 'NICHT_VOLLSTAENDIG_GEPRUEFT'): UnsichererZeitpunkt => ({
  art: 'UNBEKANNT',
  kenntnisstand,
});

function grenzen(z: UnsichererZeitpunkt): [number, number] | undefined {
  switch (z.art) {
    case 'EXAKT':
      return [z.zeit.getTime(), z.zeit.getTime()];
    case 'ZEITRAUM':
      return [z.von.getTime(), z.bis.getTime()];
    case 'UNBEKANNT':
      return undefined;
  }
}

/** Liegt `a` sicher vor `b`? Überlappende Zeiträume oder unbekannte Zeitpunkte liefern „UNKLAR“. */
export function liegtVor(a: UnsichererZeitpunkt, b: UnsichererZeitpunkt): Wahrheitswert {
  const ga = grenzen(a);
  const gb = grenzen(b);
  if (!ga || !gb) return 'UNKLAR';
  if (ga[1] < gb[0]) return 'JA';
  if (ga[0] >= gb[1]) return 'NEIN';
  return 'UNKLAR';
}

/** Serialisierung für Historie und JSON-Spalten. */
export type UnsichererZeitpunktJson =
  | { art: 'EXAKT'; zeit: string; kenntnisstand: Kenntnisstand }
  | { art: 'ZEITRAUM'; von: string; bis: string; kenntnisstand: Kenntnisstand }
  | { art: 'UNBEKANNT'; kenntnisstand: Kenntnisstand };

export function zuJson(z: UnsichererZeitpunkt): UnsichererZeitpunktJson {
  switch (z.art) {
    case 'EXAKT':
      return { art: 'EXAKT', zeit: z.zeit.toISOString(), kenntnisstand: z.kenntnisstand };
    case 'ZEITRAUM':
      return { art: 'ZEITRAUM', von: z.von.toISOString(), bis: z.bis.toISOString(), kenntnisstand: z.kenntnisstand };
    case 'UNBEKANNT':
      return { art: 'UNBEKANNT', kenntnisstand: z.kenntnisstand };
  }
}

export function ausJson(j: UnsichererZeitpunktJson): UnsichererZeitpunkt {
  switch (j.art) {
    case 'EXAKT':
      return exakt(new Date(j.zeit), j.kenntnisstand);
    case 'ZEITRAUM':
      return zeitraum(new Date(j.von), new Date(j.bis), j.kenntnisstand);
    case 'UNBEKANNT':
      return unbekannt(j.kenntnisstand);
  }
}
