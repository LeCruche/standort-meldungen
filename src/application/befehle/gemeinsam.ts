import { desc, eq } from 'drizzle-orm';
import { darfVorgangBearbeiten, darfVorgangLesen } from '../../domain/rechte';
import { ablehnung, erfolg, type Ergebnis } from '../../domain/typen';
import { reparaturschritt } from '../../infrastructure/db/schema';
import type { UnitOfWork, VorgangZeile } from '../unit-of-work';

/** Optionen jeder Formularabsendung (Plan 3, Grundsatz 5). */
export interface Absendung {
  /** Erwartete Vorgangsversion aus dem Formular. */
  readonly version?: number;
  /** Kennung der Formularabsendung. */
  readonly anfrageKennung?: string;
}

/**
 * Sperrt den Vorgang und prüft das Bearbeitungsrecht (GR-ORG-001). Fremde Verantwortliche erfahren
 * nicht einmal die Existenz (NICHT_GEFUNDEN); die Geschäftsführung darf lesen, aber nicht operativ ändern.
 */
export async function operativSperren(
  uow: UnitOfWork,
  vorgangId: string,
  version: number | undefined,
): Promise<Ergebnis<VorgangZeile>> {
  const gesperrt = await uow.vorgangSperren(vorgangId);
  if (!gesperrt.ok) return gesperrt;
  const v = gesperrt.wert;
  if (!darfVorgangLesen(uow.akteur, v)) return ablehnung('NICHT_GEFUNDEN');
  if (!darfVorgangBearbeiten(uow.akteur, v)) return ablehnung('KEINE_BERECHTIGUNG');
  if (version !== undefined && v.version !== version) return ablehnung('VERALTET');
  return erfolg(v);
}

export type SchrittZeile = typeof reparaturschritt.$inferSelect;

/** Der aktuelle Schritt ist der mit der höchsten Nummer. */
export async function aktuellerSchritt(uow: UnitOfWork, vorgangId: string): Promise<SchrittZeile> {
  const [s] = await uow.tx
    .select()
    .from(reparaturschritt)
    .where(eq(reparaturschritt.vorgangId, vorgangId))
    .orderBy(desc(reparaturschritt.nummer))
    .limit(1);
  if (!s) throw new Error(`Vorgang ${vorgangId} hat keinen Reparaturschritt`);
  return s;
}
