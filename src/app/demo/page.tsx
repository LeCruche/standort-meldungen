import { demoZeit } from '@/application/demo';
import { standardKontext } from '@/application/kontext';
import { demoUhrSetzen, demoZuruecksetzen } from '../_komponenten/aktionen';
import { formatZeit } from '../_komponenten/format';

/** Demo-Steuerung: Demo-Uhr (TE-07) und Demo-Reset (Plan 9). Keine fachlichen Aktionen. */
export default async function Demo({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const parameter = await searchParams;
  const jetzt = await demoZeit(standardKontext());

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-2xl font-semibold">Demo-Steuerung</h1>

      <section className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
        <h2 className="font-semibold">Demo-Uhr</h2>
        <p className="text-sm text-stone-600">
          Aktuelle Demo-Zeit: <strong>{formatZeit(jetzt)}</strong> (Europe/Vienna). Ab dem eingestellten Zeitpunkt läuft die
          Zeit normal weiter.
        </p>
        <form action={demoUhrSetzen} className="flex flex-wrap items-center gap-2">
          <input type="datetime-local" name="zeit" defaultValue="2026-11-02T08:00" className="eingabe" />
          <button type="submit" name="aktion" value="stellen" className="knopf">
            Stellen
          </button>
          <button type="submit" name="aktion" value="system" className="knopf-zweit">
            Systemzeit verwenden
          </button>
        </form>
      </section>

      <section className="space-y-3 rounded-lg border border-red-200 bg-white p-4">
        <h2 className="font-semibold">Demo zurücksetzen</h2>
        <p className="text-sm text-stone-600">
          Löscht alle Vorgänge und die Historie und stellt die Stammdaten wieder her. Zur Bestätigung „zuruecksetzen“
          eingeben.
        </p>
        {parameter.erledigt && <p className="text-sm text-green-700">Die Demo wurde zurückgesetzt.</p>}
        {parameter.fehler && <p className="text-sm text-red-700">Bestätigung fehlt; nichts wurde geändert.</p>}
        <form action={demoZuruecksetzen} className="flex flex-wrap items-center gap-2">
          <input name="bestaetigung" placeholder="zuruecksetzen" className="eingabe" autoComplete="off" />
          <button type="submit" className="knopf">
            Zurücksetzen
          </button>
        </form>
      </section>
    </div>
  );
}
