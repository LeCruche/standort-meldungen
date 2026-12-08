/**
 * Testbefehl für P0: legt einen Vorgang über die Unit of Work an, ohne die fachlichen Prüfungen
 * des späteren Befehls „Vorgang anlegen“ (P1). Nur für Grundlagentests der Unit of Work und Sichtbarkeit.
 */
import type { Kontext } from '../../src/application/kontext';
import { befehlAusfuehren } from '../../src/application/unit-of-work';
import { erfolg, type Akteur } from '../../src/domain/typen';

export async function rohVorgangAnlegen(
  kontext: Kontext,
  akteur: Akteur,
  daten: { standortId: string; themenbereichId: string; verantwortlichId?: string; beschreibung?: string },
) {
  const ergebnis = await befehlAusfuehren(kontext, { akteur, befehl: 'TEST_VORGANG_ANLEGEN' }, async (uow) => {
    const v = await uow.vorgangAnlegen({
      standortId: daten.standortId,
      themenbereichId: daten.themenbereichId,
      verantwortlichId: daten.verantwortlichId ?? akteur.personId,
      beschreibung: daten.beschreibung ?? 'Testvorgang',
    });
    return erfolg({ id: v.id, referenz: v.referenz });
  });
  if (!ergebnis.ok) throw new Error(`Testvorgang nicht angelegt: ${ergebnis.grund}`);
  return ergebnis.wert;
}
