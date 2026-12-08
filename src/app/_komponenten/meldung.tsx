import { ABLEHNUNGSGRUENDE, type Ablehnungsgrund } from '@/domain/typen';

/** Zeigt den Ablehnungsgrund eines Befehls als verständlichen Satz oder eine Erfolgsmeldung (Plan 5.1). */
export function Meldung({ parameter }: { parameter: Record<string, string | undefined> }) {
  if (parameter.fehler) {
    const satz = ABLEHNUNGSGRUENDE[parameter.fehler as Ablehnungsgrund] ?? 'Die Aktion wurde abgelehnt.';
    return (
      <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
        {satz}
        {parameter.hinweis ? ` (${parameter.hinweis})` : ''}
      </p>
    );
  }
  if (parameter.erledigt) {
    return (
      <p role="status" className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
        {parameter.erledigt}
      </p>
    );
  }
  return null;
}
