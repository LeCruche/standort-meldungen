/**
 * Szenario-Harness (Plan 10). Jedes Abnahmeszenario wird ein Test mit derselben ID:
 *
 * ```ts
 * szenario('SZ-REP-001', async ({ als, erwarte }) => { … });
 * ```
 *
 * - Jedes Szenario läuft in einer eigenen Datenbank mit Stammdaten und fester Uhr (02.11.2026, 08:00 Wien).
 * - Ausgangsdaten entstehen über dieselben Befehle wie in der Oberfläche (Builder in `gegeben`),
 *   damit jede Ausgangslage gültig ist. Builder und Befehle wachsen mit den Phasen P1 bis P7.
 * - Nach dem Szenario werden die durchlaufenen Übergänge für das Prüfskript aufgezeichnet.
 * - Die Anforderungs-IDs liest das Prüfskript aus den Abnahmeszenarien; der Test nennt nur seine SZ-ID.
 */
import { test } from 'vitest';
import { gegebenFuer, type Gegeben } from './gegeben';
import { aufzeichnen } from './rueckverfolgung';
import { weltErzeugen, type Vorname, type Welt } from './welt';

export interface SzenarioWerkzeuge {
  readonly welt: Welt;
  /** Akteur zu einem Demo-Vornamen. */
  readonly als: (vorname: Vorname) => ReturnType<Welt['person']>;
  /** Builder für Ausgangsdaten über dieselben Befehle wie die Oberfläche. */
  readonly gegeben: Gegeben;
}

const SZ_ID = /^SZ-(ORG|REP|DASH|INT|HIST)-\d{3}$/;

export function szenario(id: string, ablauf: (w: SzenarioWerkzeuge) => Promise<void>, startzeit?: Date): void {
  if (!SZ_ID.test(id)) throw new Error(`Ungültige Szenario-ID: ${id}`);
  test(id, async () => {
    const welt = await weltErzeugen(startzeit);
    try {
      await ablauf({ welt, als: (vorname) => welt.person(vorname), gegeben: gegebenFuer(welt) });
      await aufzeichnen({ szenario: id, uebergaenge: await welt.durchlaufeneUebergaenge() });
    } finally {
      await welt.beenden();
    }
  });
}
