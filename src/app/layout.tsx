import type { Metadata } from 'next';
import Link from 'next/link';
import { demoPersonen } from '@/application/abfragen/organisation';
import { demoZeit } from '@/application/demo';
import { standardKontext } from '@/application/kontext';
import { ROLLEN_BEZEICHNUNG } from '@/domain/typen';
import { aktuellerAkteur } from './_komponenten/akteur';
import { formatZeit } from './_komponenten/format';
import { PersonenWahl } from './_komponenten/PersonenWahl';
import './globals.css';

export const metadata: Metadata = {
  title: 'Reparatursteuerung (Demo)',
  description: 'Prototyp: Standortübergreifende Reparatursteuerung mit Demodaten',
};

export const dynamic = 'force-dynamic';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const kontext = standardKontext();
  const [personen, akteur, jetzt] = await Promise.all([demoPersonen(kontext), aktuellerAkteur(), demoZeit(kontext)]);

  return (
    <html lang="de">
      <body>
        <div role="note" className="bg-amber-300 px-4 py-1.5 text-center text-sm font-medium text-amber-950">
          Demodaten, Rollensimulation ohne Anmeldung
        </div>
        <header className="bg-stone-900 text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <nav className="flex items-center gap-5">
              <Link href="/" className="font-semibold">
                Reparatursteuerung
              </Link>
              <Link href="/demo" className="text-sm text-stone-300 hover:text-white">
                Demo
              </Link>
            </nav>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-stone-300" title="Demo-Uhr">
                {formatZeit(jetzt)}
              </span>
              <PersonenWahl
                personen={personen.map((p) => ({ ...p, rolle: ROLLEN_BEZEICHNUNG[p.rolle] }))}
                aktiv={akteur?.personId}
              />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
