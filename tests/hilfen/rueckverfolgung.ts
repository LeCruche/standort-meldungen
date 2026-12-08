/** Aufzeichnung, welche Übergänge ein Szenariotest tatsächlich durchlaufen hat (Plan 10, Rückverfolgbarkeit). */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const RUECKVERFOLGUNG_ORDNER = path.resolve(import.meta.dirname, '../../var/rueckverfolgung');

export interface Aufzeichnung {
  readonly szenario: string;
  readonly uebergaenge: readonly string[];
}

export async function aufzeichnen(eintrag: Aufzeichnung): Promise<void> {
  await mkdir(RUECKVERFOLGUNG_ORDNER, { recursive: true });
  await writeFile(path.join(RUECKVERFOLGUNG_ORDNER, `${eintrag.szenario}.json`), JSON.stringify(eintrag, null, 2));
}
