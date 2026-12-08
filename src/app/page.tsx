import Link from 'next/link';
import { zustaendigkeitenAnzeigen } from '@/application/abfragen/organisation';
import { sichtbareVorgaenge } from '@/application/abfragen/sichtbarkeit';
import { standardKontext } from '@/application/kontext';
import { STATUS_BEZEICHNUNG } from '@/domain/status';
import { ROLLEN_BEZEICHNUNG } from '@/domain/typen';
import { aktuellerAkteur } from './_komponenten/akteur';
import { formatZeit } from './_komponenten/format';

export default async function Uebersicht() {
  const akteur = await aktuellerAkteur();
  if (!akteur) {
    return (
      <section className="max-w-xl space-y-3">
        <h1 className="text-2xl font-semibold">Willkommen</h1>
        <p>
          Wählen Sie oben rechts eine Demo-Person. Die Auswahl simuliert Person und Rolle; sie ist keine Anmeldung.
        </p>
      </section>
    );
  }

  const kontext = standardKontext();
  const [vorgaenge, matrix] = await Promise.all([sichtbareVorgaenge(kontext, akteur), zustaendigkeitenAnzeigen(kontext)]);
  const eigeneZustaendigkeiten = matrix.filter((z) => z.personId === akteur.personId);
  const gf = akteur.rolle === 'GESCHAEFTSFUEHRUNG';

  return (
    <div className="space-y-8">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">{gf ? 'Alle Vorgänge' : 'Meine Vorgänge'}</h1>
          {!gf && (
            <Link href="/vorgaenge/neu" className="knopf">
              Neuer Vorgang
            </Link>
          )}
        </div>
        <p className="mt-1 text-sm text-stone-600">
          {akteur.anzeigename} · {ROLLEN_BEZEICHNUNG[akteur.rolle]}
          {gf
            ? ' · liest alle Vorgänge, bearbeitet Freigaben und überträgt Klärungsfälle'
            : ` · zuständig für ${eigeneZustaendigkeiten.map((z) => `${z.standort}/${z.themenbereich}`).join(', ')}`}
        </p>
      </section>

      <section className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="tabelle w-full text-sm">
          <thead>
            <tr>
              <th>Referenz</th>
              <th>Standort</th>
              <th>Themenbereich</th>
              <th>Verantwortlich</th>
              <th>Status</th>
              <th>Angelegt</th>
            </tr>
          </thead>
          <tbody>
            {vorgaenge.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-stone-500">
                  Noch keine Vorgänge.
                </td>
              </tr>
            ) : (
              vorgaenge.map((v) => (
                <tr key={v.id}>
                  <td>
                    <Link href={`/vorgaenge/${v.referenz}`} className="font-medium underline">
                      {v.referenz}
                    </Link>
                  </td>
                  <td>{v.standort}</td>
                  <td>{v.themenbereich}</td>
                  <td>{v.verantwortlich}</td>
                  <td>{STATUS_BEZEICHNUNG[v.status]}</td>
                  <td>{formatZeit(v.angelegtAm)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Zuständigkeitsmatrix (Demodaten)</h2>
        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="tabelle w-full text-sm">
            <thead>
              <tr>
                <th>Standort</th>
                <th>Themenbereich</th>
                <th>Verantwortlich</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((z) => (
                <tr key={`${z.standort}-${z.themenbereich}`} className={z.personId === akteur.personId ? 'bg-amber-50' : ''}>
                  <td>{z.standort}</td>
                  <td>{z.themenbereich}</td>
                  <td>{z.person}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
