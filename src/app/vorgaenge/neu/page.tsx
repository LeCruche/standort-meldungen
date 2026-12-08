import { notFound } from 'next/navigation';
import { zustaendigkeitenAnzeigen } from '@/application/abfragen/organisation';
import { standardKontext } from '@/application/kontext';
import { aktuellerAkteur } from '../../_komponenten/akteur';
import { Meldung } from '../../_komponenten/meldung';
import { vorgangAnlegenAktion } from '../aktionen';

/** Manuelle Anlage (ANF-REP-001). Wählbar sind die eigenen Zuständigkeiten; der Server prüft trotzdem. */
export default async function NeuerVorgang({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const akteur = await aktuellerAkteur();
  if (!akteur || akteur.rolle !== 'VERANTWORTLICHE') notFound();
  const parameter = await searchParams;
  const eigene = (await zustaendigkeitenAnzeigen(standardKontext())).filter((z) => z.personId === akteur.personId);

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Neuer Vorgang</h1>
      <Meldung parameter={parameter} />
      <form action={vorgangAnlegenAktion} className="space-y-4 rounded-lg border border-stone-200 bg-white p-4">
        <input type="hidden" name="anfrage" value={crypto.randomUUID()} />
        <label className="block space-y-1">
          <span className="text-sm font-medium">Standort und Themenbereich</span>
          <select name="zustaendigkeit" className="eingabe block w-full" defaultValue="">
            <option value="">– bitte wählen –</option>
            {eigene.map((z) => (
              <option key={`${z.standortId}/${z.themenbereichId}`} value={`${z.standortId}/${z.themenbereichId}`}>
                {z.standort} / {z.themenbereich}
              </option>
            ))}
          </select>
          <span className="text-xs text-stone-500">Die Zuständigkeit ergibt sich aus der Matrix; angeboten werden Ihre Kombinationen.</span>
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Beschreibung</span>
          <textarea name="beschreibung" rows={3} className="eingabe block w-full" placeholder="z. B. Lüftungsmotor ausgefallen" />
        </label>
        <button type="submit" className="knopf">
          Vorgang anlegen
        </button>
      </form>
    </div>
  );
}
