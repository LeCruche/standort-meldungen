import { notFound } from 'next/navigation';
import { historieFuer, vorgangFuer } from '@/application/abfragen/sichtbarkeit';
import { standardKontext } from '@/application/kontext';
import { STATUS_BEZEICHNUNG } from '@/domain/status';
import { ROLLEN_BEZEICHNUNG } from '@/domain/typen';
import { aktuellerAkteur } from '../../_komponenten/akteur';
import { formatZeit } from '../../_komponenten/format';

/** Detailansicht. Fremde und unbekannte Vorgänge liefern gleichermaßen 404 (Plan 5.6). */
export default async function VorgangDetail({ params }: { params: Promise<{ referenz: string }> }) {
  const { referenz } = await params;
  const akteur = await aktuellerAkteur();
  if (!akteur) notFound();
  const kontext = standardKontext();
  const [vorgang, historie] = await Promise.all([
    vorgangFuer(kontext, akteur, referenz),
    historieFuer(kontext, akteur, referenz),
  ]);
  if (!vorgang || !historie) notFound();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold">{vorgang.referenz}</h1>
        <p className="mt-1 text-stone-700">{vorgang.beschreibung}</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-stone-500">Status</dt>
            <dd className="font-medium">{STATUS_BEZEICHNUNG[vorgang.status]}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Standort / Themenbereich</dt>
            <dd>
              {vorgang.standort} / {vorgang.themenbereich}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Verantwortlich</dt>
            <dd>{vorgang.verantwortlich}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Angelegt</dt>
            <dd>{formatZeit(vorgang.angelegtAm)}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Historie</h2>
        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="tabelle w-full text-sm">
            <thead>
              <tr>
                <th>Erfasst</th>
                <th>Person (Rolle)</th>
                <th>Ereignis</th>
                <th>Feld</th>
                <th>Alt</th>
                <th>Neu</th>
                <th>Quelle</th>
              </tr>
            </thead>
            <tbody>
              {historie.map((h, i) => (
                <tr key={`${h.aktionId}-${i}`}>
                  <td className="whitespace-nowrap">{formatZeit(h.erfasstAm)}</td>
                  <td>
                    {h.person} ({ROLLEN_BEZEICHNUNG[h.rolle]})
                  </td>
                  <td>
                    {h.ereignisart}
                    {h.uebergangId ? ` · ${h.uebergangId}` : ''}
                  </td>
                  <td>{h.feld ?? '–'}</td>
                  <td className="text-stone-500">{h.alterWert === null ? '–' : JSON.stringify(h.alterWert)}</td>
                  <td>{h.neuerWert === null ? '–' : JSON.stringify(h.neuerWert)}</td>
                  <td>{h.herkunft === 'MANUELL' ? 'manuelle Aktion' : 'Meldung'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
