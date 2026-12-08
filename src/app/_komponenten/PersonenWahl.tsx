'use client';

import { personWaehlen } from './aktionen';

interface Props {
  personen: { id: string; anzeigename: string; rolle: string }[];
  aktiv: string | undefined;
}

/** Sichtbare Personenwahl zur Rollensimulation (GR-ORG-003, ANF-ORG-001). */
export function PersonenWahl({ personen, aktiv }: Props) {
  return (
    <form action={personWaehlen} className="flex items-center gap-2">
      <label htmlFor="person" className="text-sm text-stone-300">
        Handelnde Person
      </label>
      <select
        id="person"
        name="person"
        defaultValue={aktiv ?? ''}
        className="rounded-md border border-stone-600 bg-stone-800 px-2 py-1 text-sm text-white"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        <option value="">– bitte wählen –</option>
        {personen.map((p) => (
          <option key={p.id} value={p.id}>
            {p.anzeigename} ({p.rolle})
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="knopf-zweit">
          Wechseln
        </button>
      </noscript>
    </form>
  );
}
