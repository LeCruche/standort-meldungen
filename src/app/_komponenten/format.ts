import { ANZEIGE_ZEITZONE } from '@/config/konstanten';

const datumZeit = new Intl.DateTimeFormat('de-AT', {
  timeZone: ANZEIGE_ZEITZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** Anzeige in Europe/Vienna; gespeichert wird in UTC (TE-06). */
export const formatZeit = (d: Date): string => datumZeit.format(d);

/** Wert eines `datetime-local`-Felds als Wiener Ortszeit in UTC umrechnen. */
export function wienerOrtszeitZuUtc(eingabe: string): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(eingabe);
  if (!m) return undefined;
  const [, j, mo, t, h, mi] = m.map(Number) as [number, number, number, number, number, number];
  const alsUtc = Date.UTC(j, mo - 1, t, h, mi);
  // Versatz der Zeitzone zu diesem Zeitpunkt bestimmen
  const teile = new Intl.DateTimeFormat('en-US', {
    timeZone: ANZEIGE_ZEITZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(alsUtc));
  const wert = (typ: string) => Number(teile.find((p) => p.type === typ)!.value);
  const ortszeitDesUtc = Date.UTC(wert('year'), wert('month') - 1, wert('day'), wert('hour'), wert('minute'));
  return new Date(alsUtc - (ortszeitDesUtc - alsUtc));
}

/** Zeitpunkt als Wert für ein `datetime-local`-Feld in Wiener Ortszeit. */
export function alsWienerOrtszeit(d: Date): string {
  const teile = new Intl.DateTimeFormat('en-CA', {
    timeZone: ANZEIGE_ZEITZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(d);
  const w = (typ: string) => teile.find((p) => p.type === typ)!.value;
  return `${w('year')}-${w('month')}-${w('day')}T${w('hour')}:${w('minute')}`;
}

const euroFormat = new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR' });
export const formatCent = (betrag: number): string => euroFormat.format(betrag / 100);
