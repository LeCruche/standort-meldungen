import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { DemoUhr, FesteUhr } from '../../src/infrastructure/uhr';
import { weltErzeugen, type Welt } from '../hilfen/welt';

let w: Welt;
beforeEach(async () => {
  w = await weltErzeugen();
});
afterEach(async () => {
  await w.beenden();
});

describe('Demo-Uhr (TE-07)', () => {
  test('ohne Einstellung gilt die Systemzeit', async () => {
    const system = new FesteUhr(new Date('2026-12-08T10:00:00Z'));
    expect(await new DemoUhr(w.db, system).jetzt()).toEqual(new Date('2026-12-08T10:00:00Z'));
  });

  test('eingestellte Demo-Zeit läuft ab dem Bezugspunkt weiter und lässt sich zurücksetzen', async () => {
    const system = new FesteUhr(new Date('2026-12-08T10:00:00Z'));
    const uhr = new DemoUhr(w.db, system);
    await uhr.stellen(new Date('2026-11-02T07:00:00Z'));
    expect(await uhr.jetzt()).toEqual(new Date('2026-11-02T07:00:00Z'));
    system.vorstellen(90_000);
    expect(await uhr.jetzt()).toEqual(new Date('2026-11-02T07:01:30Z'));
    await uhr.stellen(null);
    expect(await uhr.jetzt()).toEqual(new Date('2026-12-08T10:01:30Z'));
  });
});
