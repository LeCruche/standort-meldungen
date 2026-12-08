import { describe, expect, test } from 'vitest';
import { ablehnungPruefen, angebotErfassbar, angebotsdatenPruefen, bewertungPruefen, istMailadresse } from '../../src/domain/angebot';
import { cent } from '../../src/domain/betrag';
import { STATUS_WERTE } from '../../src/domain/status';

const jetzt = new Date('2026-11-02T07:00:00Z');
const gueltig = {
  anbieter: 'Demo Klima GmbH',
  anbieterMail: 'angebot@demo-klima.example',
  leistungsumfang: 'Austausch',
  betrag: cent(540_000),
  eingangsweg: 'MAIL' as const,
  eingangAm: jetzt,
};

describe('Angebotsdaten (TK-01)', () => {
  test('gültige Daten werden getrimmt, die Mailadresse klein geschrieben', () => {
    expect(angebotsdatenPruefen({ ...gueltig, anbieter: ' Demo ', anbieterMail: 'A@B.example' }, jetzt)).toMatchObject({
      ok: true,
      wert: { anbieter: 'Demo', anbieterMail: 'a@b.example' },
    });
  });
  test.each(['angebot@demo-klima.example', 'a.b+c@x.co'])('Mailadresse %s gültig', (m) => expect(istMailadresse(m)).toBe(true));
  test.each(['', 'a@b', 'a b@c.de', '@c.de', 'a@@c.de'])('Mailadresse %s ungültig', (m) => expect(istMailadresse(m)).toBe(false));
  test('Betrag 0 € ist zulässig (kostenfreie Nachbesserung)', () => {
    expect(angebotsdatenPruefen({ ...gueltig, betrag: cent(0) }, jetzt).ok).toBe(true);
  });
  test('Eingang genau jetzt ist zulässig, eine Millisekunde später nicht', () => {
    expect(angebotsdatenPruefen(gueltig, jetzt).ok).toBe(true);
    expect(angebotsdatenPruefen({ ...gueltig, eingangAm: new Date(jetzt.getTime() + 1) }, jetzt).ok).toBe(false);
  });
});

describe('Status und Bewertungslage', () => {
  test('Erfassung in allen aktiven Status, nicht in Abgeschlossen und Storniert', () => {
    expect(STATUS_WERTE.filter(angebotErfassbar)).toEqual(['OFFEN', 'ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN']);
  });
  const lage = { status: 'ANGEBOTE_OFFEN' as const, istAktuellerSchritt: true, schrittGesperrt: false, abgelehnt: false };
  test('Bewertung nur im aktuellen, nicht gesperrten Schritt', () => {
    expect(bewertungPruefen(lage).ok).toBe(true);
    expect(bewertungPruefen({ ...lage, status: 'ERGEBNIS_PRUEFEN' }).ok).toBe(true);
    expect(bewertungPruefen({ ...lage, status: 'BEAUFTRAGT' })).toMatchObject({ grund: 'IM_STATUS_NICHT_MOEGLICH' });
    expect(bewertungPruefen({ ...lage, istAktuellerSchritt: false })).toMatchObject({ grund: 'NICHT_AKTUELLER_SCHRITT' });
    expect(bewertungPruefen({ ...lage, schrittGesperrt: true })).toMatchObject({ grund: 'IM_STATUS_NICHT_MOEGLICH' });
    expect(bewertungPruefen({ ...lage, abgelehnt: true })).toMatchObject({ grund: 'ANGEBOT_ABGELEHNT' });
  });
  test('Ablehnung nur bei Ungeeignet mit Begründung', () => {
    expect(ablehnungPruefen({ ...lage, bewertung: 'UNGEEIGNET', grund: 'passt nicht' }).ok).toBe(true);
    expect(ablehnungPruefen({ ...lage, bewertung: 'GEEIGNET', grund: 'passt nicht' })).toMatchObject({ grund: 'ABLEHNUNG_NUR_UNGEEIGNET' });
    expect(ablehnungPruefen({ ...lage, bewertung: 'UNGEEIGNET', grund: ' ' })).toMatchObject({ grund: 'ABLEHNUNG_NUR_UNGEEIGNET' });
  });
});
