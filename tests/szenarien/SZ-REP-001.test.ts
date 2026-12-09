import { describe, expect } from 'vitest';
import { angebotErfassen } from '../../src/application/befehle/angebot';
import { vorgangAnlegen } from '../../src/application/befehle/vorgang';
import { vorgangDetail } from '../../src/application/abfragen/vorgang-detail';
import { cent } from '../../src/domain/betrag';
import { szenario } from '../hilfen/szenario';

describe('REP – Reparaturvorgänge', () => {
  szenario('SZ-REP-001', async ({ welt, als }) => {
    const anna = await als('Anna');

    // Aktion 1: Nord, Haustechnik, „Lüftungsmotor ausgefallen“ erfassen und speichern
    const anlage = await vorgangAnlegen(welt, anna, {
      standortId: 'NORD',
      themenbereichId: 'HAUSTECHNIK',
      beschreibung: 'Lüftungsmotor ausgefallen',
    });
    expect(anlage.ok).toBe(true);
    if (!anlage.ok) return;
    expect(anlage.wert.referenz).toBe('D-NORD-01');

    // Erwartet: genau ein Verantwortlicher Anna, initial Neu; kein Statuswechsel bei der Anlage
    let v = (await welt.vorgangLesen(anlage.wert.id))!;
    expect(v).toMatchObject({ verantwortlichId: 'anna-berger', status: 'NEU', stornoAusgangsstatus: null });
    let historie = await welt.historie(v.id);
    expect(historie.filter((h) => h.ereignisart === 'STATUSWECHSEL')).toHaveLength(0);
    const statusBeiAnlage = historie.find((h) => h.objektTyp === 'vorgang' && h.feld === 'status');
    expect(statusBeiAnlage).toMatchObject({ uebergangId: 'T-01', ereignisart: 'ANGELEGT', alterWert: null, neuerWert: 'NEU' });
    expect(statusBeiAnlage!.aktion).toMatchObject({ personId: 'anna-berger', rolle: 'VERANTWORTLICHE', herkunft: 'MANUELL' });

    // Aktion 2: Angebot A-N1 von Demo Klima über 5.400 € für Schritt 1 manuell anlegen; es ging am 02.11.2026 um 07:20
    // per Mail von angebot@demo-klima.example direkt bei Anna ein
    welt.uhr.vorstellen(30 * 60_000);
    const eingang = new Date('2026-11-02T07:20:00Z');
    const erfasst = await angebotErfassen(welt, anna, {
      vorgangId: v.id,
      version: v.version,
      schrittNummer: 1,
      referenz: 'A-N1',
      anbieter: 'Demo Klima GmbH',
      anbieterMail: 'angebot@demo-klima.example',
      leistungsumfang: 'Austausch Lüftungsmotor',
      betrag: cent(540_000),
      eingangAm: eingang,
    });
    expect(erfasst).toMatchObject({ ok: true, wert: { referenz: 'A-N1', schrittNummer: 1, status: 'ANGEBOTE_EINHOLEN' } });

    // Erwartet: Angebote einholen über T-03; A-N1 Ungeprüft, eindeutig Schritt 1, mit Anbieter-Mailadresse und Eingang
    v = (await welt.vorgangLesen(v.id))!;
    expect(v.status).toBe('ANGEBOTE_EINHOLEN');
    const detail = (await vorgangDetail(welt, anna, 'D-NORD-01'))!;
    expect(detail.schritte).toHaveLength(1);
    expect(detail.schritte[0]!.nummer).toBe(1);
    expect(detail.schritte[0]!.angebote).toEqual([
      expect.objectContaining({
        referenz: 'A-N1',
        anbieter: 'Demo Klima GmbH',
        anbieterMail: 'angebot@demo-klima.example',
        betragCent: 540_000,
        bewertung: 'UNGEPRUEFT',
        herkunft: 'MANUELL',
        eingangAm: eingang,
      }),
    ]);

    // Erwartet: Anlage und tatsächlicher Statuswechsel nachvollziehbar
    historie = await welt.historie(v.id);
    const wechsel = historie.filter((h) => h.ereignisart === 'STATUSWECHSEL');
    expect(wechsel).toHaveLength(1);
    expect(wechsel[0]).toMatchObject({ uebergangId: 'T-03', feld: 'status', alterWert: 'NEU', neuerWert: 'ANGEBOTE_EINHOLEN' });
    expect(wechsel[0]!.aktion).toMatchObject({ personId: 'anna-berger', rolle: 'VERANTWORTLICHE', herkunft: 'MANUELL', typ: 'ANGEBOT_ERFASSEN' });
    const angebotsEintraege = historie.filter((h) => h.objektTyp === 'angebot');
    expect(Object.fromEntries(angebotsEintraege.map((h) => [h.feld, h.neuerWert]))).toMatchObject({
      referenz: 'A-N1',
      anbieterMail: 'angebot@demo-klima.example',
      betragCent: 540_000,
      bewertung: 'UNGEPRUEFT',
      herkunft: 'MANUELL',
      eingangAm: eingang.toISOString(),
    });
    // Der Eingang ist als fachlicher Zeitpunkt von der Erfassung getrennt (GR-HIST-001)
    expect(angebotsEintraege.every((h) => h.fachzeit?.getTime() === eingang.getTime())).toBe(true);
    expect(angebotsEintraege[0]!.aktion.erfasstAm.getTime()).toBeGreaterThan(eingang.getTime());
    // Angebotserfassung und Statuswechsel gehören zu derselben Aktion
    expect(new Set([...angebotsEintraege, ...wechsel].map((h) => h.aktionId)).size).toBe(1);
  });
});
