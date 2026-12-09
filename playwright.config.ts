import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

/** Ende-zu-Ende-Tests (Plan 10) gegen eine eigene Datenbank, damit Entwicklungsdaten unberührt bleiben. */
const E2E_DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? (process.env.DATABASE_URL ?? '').replace(/\/[^/]+$/, '/reparatur_e2e');
const PORT = 3200;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    locale: 'de-AT',
    timezoneId: 'Europe/Vienna',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Produktions-Build statt next dev: näher am Betrieb und ohne Konflikt mit einem laufenden Entwicklungsserver.
    // In der CI ist bereits gebaut (E2E_OHNE_BUILD=1).
    command: `npx tsx tests/e2e/vorbereiten.ts && ${process.env.E2E_OHNE_BUILD ? '' : 'npx next build && '}npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 240_000,
    env: { DATABASE_URL: E2E_DATABASE_URL },
  },
});

