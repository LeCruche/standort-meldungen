import Link from 'next/link';
import { notFound } from 'next/navigation';
import { historieFuer } from '@/application/abfragen/sichtbarkeit';
import { vorgangDetail, type AngebotLesemodell } from '@/application/abfragen/vorgang-detail';
import { demoZeit } from '@/application/demo';
import { standardKontext } from '@/application/kontext';
import { BEWERTUNG_BEZEICHNUNG, BEWERTUNGEN, EINGANGSWEG_BEZEICHNUNG, EINGANGSWEGE } from '@/domain/angebot';
import { STATUS_BEZEICHNUNG } from '@/domain/status';
import { ROLLEN_BEZEICHNUNG } from '@/domain/typen';
import { aktuellerAkteur } from '../../_komponenten/akteur';
import { alsWienerOrtszeit, formatCent, formatZeit } from '../../_komponenten/format';
import { Meldung } from '../../_komponenten/meldung';
import {
  angebotAblehnenAktion,
  angebotBewertenAktion,
  angebotErfassenAktion,
  angeboteAnfordernAktion,
} from '../aktionen';

type Parameter = Promise<Record<string, string | undefined>>;

/** Detailansicht. Fremde und unbekannte Vorgänge liefern gleichermaßen 404 (Plan 5.6). */
export default async function VorgangDetailSeite({ params, searchParams }: { params: Promise<{ referenz: string }>; searchParams: Parameter }) {
  const { referenz } = await params;
  const akteur = await aktuellerAkteur();
  if (!akteur) notFound();
  const kontext = standardKontext();
  const [detail, historie, jetzt, parameter] = await Promise.all([
    vorgangDetail(kontext, akteur, referenz),
    historieFuer(kontext, akteur, referenz),
    demoZeit(kontext),
    searchParams,
  ]);
  if (!detail || !historie) notFound();
  const { vorgang, schritte, darfBearbeiten } = detail;
  const status = vorgang.status;
  const aktuell = schritte.find((s) => s.istAktuell)!;
  const bewertbar = darfBearbeiten && (status === 'ANGEBOTE_OFFEN' || status === 'ERGEBNIS_PRUEFEN');
  const versteckt = (
    <>
      <input type="hidden" name="vorgangId" value={vorgang.id} />
      <input type="hidden" name="referenz" value={vorgang.referenz} />
      <input type="hidden" name="version" value={vorgang.version} />
      <input type="hidden" name="anfrage" value={crypto.randomUUID()} />
    </>
  );

  return (
    <div className="space-y-6">
      <p className="text-sm">
        <Link href="/" className="underline">
          Übersicht
        </Link>
      </p>
      <Meldung parameter={parameter} />

      <section>
        <h1 className="text-2xl font-semibold">{vorgang.referenz}</h1>
        <p className="mt-1 text-stone-700">{vorgang.beschreibung}</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
          <Feld titel="Status">
            <strong>{STATUS_BEZEICHNUNG[status]}</strong>
          </Feld>
          <Feld titel="Standort / Themenbereich">
            {vorgang.standort} / {vorgang.themenbereich}
          </Feld>
          <Feld titel="Verantwortlich">{vorgang.verantwortlich}</Feld>
          <Feld titel="Angelegt">{formatZeit(vorgang.angelegtAm)}</Feld>
        </dl>
        {!darfBearbeiten && (
          <p className="mt-3 text-sm text-stone-500">Nur lesend: Operative Änderungen nimmt die verantwortliche Person vor.</p>
        )}
      </section>

      {schritte.map((s) => (
        <section key={s.id} className="space-y-2">
          <h2 className="text-lg font-semibold">
            Schritt {s.nummer}
            {s.istAktuell ? ' (aktuell)' : ''}: <span className="font-normal">{s.leistungsbeschreibung}</span>
          </h2>
          <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
            <table className="tabelle w-full text-sm">
              <thead>
                <tr>
                  <th>Angebot</th>
                  <th>Anbieter</th>
                  <th>Leistungsumfang</th>
                  <th className="text-right">Brutto</th>
                  <th>Eingang</th>
                  <th>Bewertung</th>
                  {bewertbar && s.istAktuell && <th>Aktion</th>}
                </tr>
              </thead>
              <tbody>
                {s.angebote.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-stone-500">
                      Noch keine Angebote erfasst.
                    </td>
                  </tr>
                ) : (
                  s.angebote.map((a) => (
                    <tr key={a.id}>
                      <td className="font-medium">{a.referenz}</td>
                      <td>
                        {a.anbieter}
                        <div className="text-xs text-stone-500">{a.anbieterMail}</div>
                      </td>
                      <td>{a.leistungsumfang}</td>
                      <td className="text-right whitespace-nowrap">{formatCent(a.betragCent)}</td>
                      <td className="whitespace-nowrap">
                        {formatZeit(a.eingangAm)}
                        <div className="text-xs text-stone-500">{EINGANGSWEG_BEZEICHNUNG[a.eingangsweg]}</div>
                      </td>
                      <td>
                        {BEWERTUNG_BEZEICHNUNG[a.bewertung]}
                        {a.abgelehnt && <div className="text-xs text-red-700">abgelehnt: {a.ablehnungsgrund}</div>}
                      </td>
                      {bewertbar && s.istAktuell && (
                        <td>
                          <AngebotAktionen a={a} versteckt={versteckt} />
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {darfBearbeiten && status !== 'ABGESCHLOSSEN' && status !== 'STORNIERT' && (
        <section className="grid gap-4 lg:grid-cols-3">
          <form action={angebotErfassenAktion} className="space-y-3 rounded-lg border border-stone-200 bg-white p-4 lg:col-span-2">
            <h2 className="font-semibold">Angebot erfassen</h2>
            {versteckt}
            <div className="grid gap-3 sm:grid-cols-2">
              <Eingabe titel="Anbieter" name="anbieter" placeholder="Demo Klima GmbH" />
              <Eingabe titel="Anbieter-Mailadresse" name="anbieterMail" type="email" placeholder="angebot@demo-klima.example" />
              <Eingabe titel="Leistungsumfang" name="leistungsumfang" />
              <Eingabe titel="Bruttobetrag in €" name="betrag" placeholder="5.400,00" inputMode="decimal" />
              <label className="block space-y-1">
                <span className="text-sm font-medium">Eingangsweg</span>
                <select name="eingangsweg" className="eingabe block w-full" defaultValue="MAIL">
                  {EINGANGSWEGE.map((e) => (
                    <option key={e} value={e}>
                      {EINGANGSWEG_BEZEICHNUNG[e]}
                    </option>
                  ))}
                </select>
              </label>
              <Eingabe titel="Eingang (Wiener Zeit)" name="eingangAm" type="datetime-local" defaultValue={alsWienerOrtszeit(jetzt)} />
              <label className="block space-y-1">
                <span className="text-sm font-medium">Schritt</span>
                <select name="schrittNummer" className="eingabe block w-full" defaultValue={aktuell.nummer}>
                  {schritte.map((s) => (
                    <option key={s.id} value={s.nummer}>
                      Schritt {s.nummer}
                      {s.istAktuell ? ' (aktuell)' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <Eingabe titel="Angebotsreferenz (optional)" name="angebotsreferenz" placeholder="wird sonst vergeben" />
            </div>
            <button type="submit" className="knopf">
              Angebot erfassen
            </button>
          </form>

          {(status === 'OFFEN' || status === 'ANGEBOTE_OFFEN') && (
            <form action={angeboteAnfordernAktion} className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
              <h2 className="font-semibold">Angebote angefordert</h2>
              <p className="text-sm text-stone-600">Dokumentiert, dass Angebote außerhalb der Plattform angefragt wurden.</p>
              {versteckt}
              <Eingabe titel="Hinweis (optional)" name="hinweis" placeholder="z. B. zwei Anbieter telefonisch angefragt" />
              <button type="submit" className="knopf-zweit">
                Anforderung dokumentieren
              </button>
            </form>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Historie</h2>
        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="tabelle w-full text-sm">
            <thead>
              <tr>
                <th>Erfasst</th>
                <th>Person (Rolle)</th>
                <th>Ereignis</th>
                <th>Objekt</th>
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
                  <td>{h.objektTyp}</td>
                  <td>{h.feld ?? '–'}</td>
                  <td className="text-stone-500">{wert(h.alterWert)}</td>
                  <td>{wert(h.neuerWert)}</td>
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

const wert = (w: unknown) => (w === null || w === undefined ? '–' : typeof w === 'string' ? w : JSON.stringify(w));

function Feld({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-stone-500">{titel}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Eingabe({ titel, ...rest }: { titel: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{titel}</span>
      <input className="eingabe block w-full" {...rest} />
    </label>
  );
}

function AngebotAktionen({ a, versteckt }: { a: AngebotLesemodell; versteckt: React.ReactNode }) {
  if (a.abgelehnt) return <span className="text-xs text-stone-500">Bewertung abgeschlossen</span>;
  return (
    <div className="space-y-2">
      <form action={angebotBewertenAktion} className="flex items-center gap-1">
        {versteckt}
        <input type="hidden" name="angebotId" value={a.id} />
        <select name="bewertung" defaultValue={a.bewertung} className="eingabe">
          {BEWERTUNGEN.map((b) => (
            <option key={b} value={b}>
              {BEWERTUNG_BEZEICHNUNG[b]}
            </option>
          ))}
        </select>
        <button type="submit" className="knopf-zweit">
          Bewerten
        </button>
      </form>
      {a.bewertung === 'UNGEEIGNET' && (
        <form action={angebotAblehnenAktion} className="flex items-center gap-1">
          {versteckt}
          <input type="hidden" name="angebotId" value={a.id} />
          <input name="grund" placeholder="Begründung" className="eingabe" />
          <button type="submit" className="knopf-zweit">
            Ablehnen
          </button>
        </form>
      )}
    </div>
  );
}
