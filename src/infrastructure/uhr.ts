import { eq } from 'drizzle-orm';
import type { Uhr } from '../domain/uhr';
import { demoEinstellung } from './db/schema';
import type { DbOderTx } from './db/verbindung';

export class SystemUhr implements Uhr {
  async jetzt(): Promise<Date> {
    return new Date();
  }
}

/** Feste, von Tests weitergestellte Uhr. */
export class FesteUhr implements Uhr {
  constructor(private zeit: Date) {}
  async jetzt(): Promise<Date> {
    return new Date(this.zeit);
  }
  stellen(zeit: Date): void {
    this.zeit = zeit;
  }
  vorstellen(millisekunden: number): void {
    this.zeit = new Date(this.zeit.getTime() + millisekunden);
  }
}

export const DEMO_UHR_SCHLUESSEL = 'uhr';

/**
 * Demo-Uhr: Ist ein Bezugszeitpunkt eingestellt, läuft die Zeit ab diesem Punkt weiter,
 * sonst gilt die Systemzeit. So sind Szenarien im November 2026 vorführbar (TE-07).
 */
export interface DemoUhrWert {
  /** Eingestellter Demo-Zeitpunkt (ISO). */
  bezug: string;
  /** Systemzeit beim Einstellen (ISO). */
  eingestelltAm: string;
}

export class DemoUhr implements Uhr {
  constructor(
    private readonly db: DbOderTx,
    private readonly system: Uhr = new SystemUhr(),
  ) {}

  async jetzt(): Promise<Date> {
    const jetzt = await this.system.jetzt();
    const [zeile] = await this.db
      .select()
      .from(demoEinstellung)
      .where(eq(demoEinstellung.schluessel, DEMO_UHR_SCHLUESSEL));
    if (!zeile) return jetzt;
    const wert = zeile.wert as DemoUhrWert;
    const versatz = jetzt.getTime() - new Date(wert.eingestelltAm).getTime();
    return new Date(new Date(wert.bezug).getTime() + versatz);
  }

  async stellen(bezug: Date | null): Promise<void> {
    if (bezug === null) {
      await this.db.delete(demoEinstellung).where(eq(demoEinstellung.schluessel, DEMO_UHR_SCHLUESSEL));
      return;
    }
    const wert: DemoUhrWert = { bezug: bezug.toISOString(), eingestelltAm: (await this.system.jetzt()).toISOString() };
    await this.db
      .insert(demoEinstellung)
      .values({ schluessel: DEMO_UHR_SCHLUESSEL, wert })
      .onConflictDoUpdate({ target: demoEinstellung.schluessel, set: { wert } });
  }
}
