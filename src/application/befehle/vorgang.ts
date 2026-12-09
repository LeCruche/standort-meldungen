/** Befehle zum Vorgang (GR-REP-001, GR-ORG-002, T-01). Angebote einholt die Anfragemail (GR-INT-007, ab P3). */
import { erfolg, type Akteur } from '../../domain/typen';
import { anlagePruefen, type Anlagedaten } from '../../domain/vorgang';
import { reparaturschritt } from '../../infrastructure/db/schema';
import { zustaendigkeitsmatrix } from '../abfragen/organisation';
import type { Kontext } from '../kontext';
import { befehlAusfuehren, type Befehlsergebnis } from '../unit-of-work';
import type { Absendung } from './gemeinsam';

export interface AngelegterVorgang {
  readonly id: string;
  readonly referenz: string;
}

/**
 * Manuelle Anlage in Neu (T-01). Die Zuständigkeit bestimmt die Matrix; anlegen darf nur die zuständige
 * Verantwortliche. Mit der Anlage entsteht Schritt 1 mit der Vorgangsbeschreibung als Leistungsbeschreibung.
 */
export async function vorgangAnlegen(
  kontext: Kontext,
  akteur: Akteur,
  daten: Partial<Anlagedaten>,
  absendung: Absendung = {},
): Promise<Befehlsergebnis<AngelegterVorgang>> {
  const geprueft = anlagePruefen(akteur, await zustaendigkeitsmatrix(kontext), daten);
  if (!geprueft.ok) return geprueft;
  return befehlAusfuehren(
    kontext,
    { akteur, befehl: 'VORGANG_ANLEGEN', ...(absendung.anfrageKennung ? { anfrageKennung: absendung.anfrageKennung } : {}) },
    async (uow) => {
      const v = await uow.vorgangAnlegen(geprueft.wert);
      await uow.einfuegen(
        reparaturschritt,
        'reparaturschritt',
        { vorgangId: v.id, nummer: 1, leistungsbeschreibung: v.beschreibung, angelegtAm: uow.zeit },
        { vorgangId: v.id },
      );
      return erfolg({ id: v.id, referenz: v.referenz });
    },
  );
}
