/**
 * Ende-zu-Ende in der Oberfläche: Personenwahl, Anlage, Angebotserfassung und -bewertung,
 * fremder Detailaufruf (Plan 10; Phase P1, SZ-REP-001 in der Oberfläche).
 */
import { expect, test, type Page } from '@playwright/test';

async function personWaehlen(page: Page, name: RegExp) {
  await page.goto('/');
  await page.getByLabel('Handelnde Person').selectOption({ label: (await optionLabel(page, name))! });
  await page.waitForLoadState('networkidle');
}

async function optionLabel(page: Page, name: RegExp) {
  const labels = await page.getByLabel('Handelnde Person').locator('option').allTextContents();
  return labels.find((l) => name.test(l));
}

test('Anna legt D-NORD-01 an, erfasst und bewertet ein Angebot; David sieht den Vorgang nicht', async ({ page }) => {
  await expect(page.goto('/')).resolves.toBeTruthy();
  await expect(page.getByText('Demodaten, Rollensimulation ohne Anmeldung')).toBeVisible();

  // Personenwahl
  await personWaehlen(page, /^Anna Berger/);
  await expect(page.getByRole('heading', { name: 'Meine Vorgänge' })).toBeVisible();
  await expect(page.getByText('Anna Berger · Verantwortliche')).toBeVisible();

  // Unvollständige Anlage wird abgelehnt
  await page.getByRole('link', { name: 'Neuer Vorgang' }).click();
  await page.getByRole('button', { name: 'Vorgang anlegen' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Eine Pflichtangabe fehlt');

  // Anlage
  await page.getByLabel('Standort und Themenbereich').selectOption({ label: 'Nord / Haustechnik' });
  await page.getByLabel('Beschreibung').fill('Lüftungsmotor ausgefallen');
  await page.getByRole('button', { name: 'Vorgang anlegen' }).click();
  await expect(page.getByRole('heading', { name: 'D-NORD-01' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Vorgang D-NORD-01 angelegt');
  await expect(page.getByTestId('vorgangsstatus')).toHaveText('Neu');

  // Angebot manuell anlegen (die Anfragemail folgt in P3)
  const angebotsformular = page.locator('form', { hasText: 'Angebot manuell anlegen' });
  await angebotsformular.getByLabel('Anbieter', { exact: true }).fill('Demo Klima GmbH');
  await angebotsformular.getByLabel('Anbieter-Mailadresse').fill('angebot@demo-klima.example');
  await angebotsformular.getByLabel('Leistungsumfang').fill('Austausch Lüftungsmotor');
  await angebotsformular.getByLabel('Bruttobetrag in €').fill('5.400,00');
  await angebotsformular.getByLabel('Angebotsreferenz (optional)').fill('A-N1');
  await angebotsformular.getByRole('button', { name: 'Angebot anlegen' }).click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Angebot A-N1 angelegt');
  await expect(page.getByTestId('vorgangsstatus')).toHaveText('Angebote einholen');
  const zeile = page.getByRole('row', { name: /^A-N1 / });
  await expect(zeile).toContainText('angebot@demo-klima.example');
  await expect(zeile).toContainText('5.400,00');
  await expect(zeile).toContainText('Ungeprüft');

  // Bewerten
  await zeile.getByRole('combobox').selectOption('GEEIGNET');
  await zeile.getByRole('button', { name: 'Bewerten' }).click();
  await expect(page.getByRole('main').getByRole('status')).toContainText('Bewertung gespeichert');
  await expect(page.getByRole('row', { name: /^A-N1 / })).toContainText('Geeignet');

  // Historie mit Übergängen
  await expect(page.getByRole('cell', { name: /T-01/ }).first()).toBeVisible();
  await expect(page.getByRole('cell', { name: 'STATUSWECHSEL · T-03' })).toBeVisible();

  // David: fremder Vorgang weder in der Übersicht noch im Detail
  await personWaehlen(page, /^David Kern/);
  await expect(page.getByRole('link', { name: 'D-NORD-01' })).toHaveCount(0);
  const antwort = await page.goto('/vorgaenge/D-NORD-01');
  expect(antwort?.status()).toBe(404);

  // Clara: liest, aber ohne Bearbeitungsformulare
  await personWaehlen(page, /^Clara Fink/);
  await page.getByRole('link', { name: 'D-NORD-01' }).click();
  await expect(page.getByText('Nur lesend')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Angebot anlegen' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Bewerten' })).toHaveCount(0);
});
