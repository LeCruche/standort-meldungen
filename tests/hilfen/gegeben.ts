/**
 * Builder für Ausgangsdaten (Plan 10). Er verwendet dieselben Befehle wie die Oberfläche, damit jede
 * Ausgangslage gültig ist, und bricht bei Ablehnung ab. Weitere Methoden kommen mit den Befehlen späterer Phasen.
 */
import { angebotBewerten, angebotErfassen } from '../../src/application/befehle/angebot';
import { vorgangAnlegen } from '../../src/application/befehle/vorgang';
import type { Kontext } from '../../src/application/kontext';
import type { Bewertung, Eingangsweg } from '../../src/domain/angebot';
import { cent } from '../../src/domain/betrag';
import type { Akteur, Ergebnis } from '../../src/domain/typen';

function erwarteErfolg<T>(e: Ergebnis<T>, was: string): T {
  if (!e.ok) throw new Error(`Ausgangsdaten: ${was} abgelehnt (${e.grund}${e.hinweis ? `: ${e.hinweis}` : ''})`);
  return e.wert;
}

export interface Gegeben {
  vorgang(als: Akteur, daten: { standortId: string; themenbereichId: string; beschreibung?: string }): Promise<{ id: string; referenz: string }>;
  angebot(
    als: Akteur,
    vorgangId: string,
    daten: {
      referenz?: string;
      anbieter?: string;
      anbieterMail?: string;
      leistungsumfang?: string;
      betragCent: number;
      eingangsweg?: Eingangsweg;
      eingangAm?: Date;
      schrittNummer?: number;
      bewertung?: Bewertung;
    },
  ): Promise<{ id: string; referenz: string }>;
}

export function gegebenFuer(kontext: Kontext): Gegeben {
  return {
    async vorgang(als, daten) {
      return erwarteErfolg(
        await vorgangAnlegen(kontext, als, { beschreibung: 'Reparaturbedarf', ...daten }),
        'Vorgang anlegen',
      );
    },
    async angebot(als, vorgangId, daten) {
      const jetzt = await kontext.uhr.jetzt();
      const a = erwarteErfolg(
        await angebotErfassen(kontext, als, {
          vorgangId,
          anbieter: daten.anbieter ?? 'Demo Service GmbH',
          anbieterMail: daten.anbieterMail ?? 'angebot@demo-service.example',
          leistungsumfang: daten.leistungsumfang ?? 'Reparatur laut Angebot',
          betrag: cent(daten.betragCent),
          eingangsweg: daten.eingangsweg ?? 'MAIL',
          eingangAm: daten.eingangAm ?? jetzt,
          ...(daten.referenz ? { referenz: daten.referenz } : {}),
          ...(daten.schrittNummer ? { schrittNummer: daten.schrittNummer } : {}),
        }),
        'Angebot erfassen',
      );
      if (daten.bewertung && daten.bewertung !== 'UNGEPRUEFT') {
        erwarteErfolg(await angebotBewerten(kontext, als, { angebotId: a.id, bewertung: daten.bewertung }), 'Angebot bewerten');
      }
      return a;
    },
  };
}
