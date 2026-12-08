/**
 * Sichtbarkeit (GR-ORG-001, Plan 5.6). Vorgänge verlassen die Abfrageschicht nur über
 * `sichtbareVorgaenge(akteur)` bzw. `vorgangFuer(akteur, …)`; eine Lesefunktion ohne Akteur wird nicht exportiert.
 * Fremde Vorgänge sind „nicht gefunden“ (404 statt 403), damit nicht einmal ihre Existenz erkennbar ist.
 */
import { and, asc, eq, type SQL } from 'drizzle-orm';
import type { Status } from '../../domain/status';
import type { Akteur, Rolle } from '../../domain/typen';
import { aktion, historieneintrag, person, standort, themenbereich, vorgang } from '../../infrastructure/db/schema';
import type { Kontext } from '../kontext';

/** Bedingung, die jede Vorgangsabfrage auf die für den Akteur sichtbaren Vorgänge beschränkt. */
function sichtbarkeitsBedingung(akteur: Akteur): SQL | undefined {
  return akteur.rolle === 'GESCHAEFTSFUEHRUNG' ? undefined : eq(vorgang.verantwortlichId, akteur.personId);
}

export interface VorgangFilter {
  readonly standortId?: string;
  readonly themenbereichId?: string;
  readonly verantwortlichId?: string;
  readonly status?: Status;
}

export interface VorgangListeneintrag {
  readonly id: string;
  readonly referenz: string;
  readonly standort: string;
  readonly themenbereich: string;
  readonly verantwortlich: string;
  readonly verantwortlichId: string;
  readonly beschreibung: string;
  readonly status: Status;
  readonly angelegtAm: Date;
  readonly version: number;
}

const listenfelder = {
  id: vorgang.id,
  referenz: vorgang.referenz,
  standort: standort.name,
  themenbereich: themenbereich.name,
  verantwortlich: person.anzeigename,
  verantwortlichId: vorgang.verantwortlichId,
  beschreibung: vorgang.beschreibung,
  status: vorgang.status,
  angelegtAm: vorgang.angelegtAm,
  version: vorgang.version,
};

/** Filter wirken immer innerhalb der sichtbaren Menge; sie erweitern keine Rechte (GR-DASH-002). */
export async function sichtbareVorgaenge(
  kontext: Kontext,
  akteur: Akteur,
  filter: VorgangFilter = {},
): Promise<VorgangListeneintrag[]> {
  const bedingungen = [
    sichtbarkeitsBedingung(akteur),
    filter.standortId ? eq(vorgang.standortId, filter.standortId) : undefined,
    filter.themenbereichId ? eq(vorgang.themenbereichId, filter.themenbereichId) : undefined,
    filter.verantwortlichId ? eq(vorgang.verantwortlichId, filter.verantwortlichId) : undefined,
    filter.status ? eq(vorgang.status, filter.status) : undefined,
  ];
  const zeilen = await kontext.db
    .select(listenfelder)
    .from(vorgang)
    .innerJoin(standort, eq(standort.id, vorgang.standortId))
    .innerJoin(themenbereich, eq(themenbereich.id, vorgang.themenbereichId))
    .innerJoin(person, eq(person.id, vorgang.verantwortlichId))
    .where(and(...bedingungen))
    .orderBy(asc(vorgang.referenz));
  return zeilen as VorgangListeneintrag[];
}

/** Einzelner Vorgang; `undefined` sowohl für nicht vorhandene als auch für fremde Vorgänge. */
export async function vorgangFuer(
  kontext: Kontext,
  akteur: Akteur,
  referenz: string,
): Promise<VorgangListeneintrag | undefined> {
  const [zeile] = await kontext.db
    .select(listenfelder)
    .from(vorgang)
    .innerJoin(standort, eq(standort.id, vorgang.standortId))
    .innerJoin(themenbereich, eq(themenbereich.id, vorgang.themenbereichId))
    .innerJoin(person, eq(person.id, vorgang.verantwortlichId))
    .where(and(eq(vorgang.referenz, referenz), sichtbarkeitsBedingung(akteur)));
  return zeile as VorgangListeneintrag | undefined;
}

export interface Historienzeile {
  readonly aktionId: string;
  readonly erfasstAm: Date;
  readonly person: string;
  readonly rolle: Rolle;
  readonly herkunft: string;
  readonly aktionTyp: string;
  readonly objektTyp: string;
  readonly objektId: string;
  readonly feld: string | null;
  readonly alterWert: unknown;
  readonly neuerWert: unknown;
  readonly ereignisart: string;
  readonly uebergangId: string | null;
  readonly fachzeit: unknown;
  readonly korrekturVon: string | null;
}

/** Historie eines Vorgangs, nur wenn der Vorgang für den Akteur sichtbar ist. */
export async function historieFuer(
  kontext: Kontext,
  akteur: Akteur,
  referenz: string,
): Promise<Historienzeile[] | undefined> {
  const v = await vorgangFuer(kontext, akteur, referenz);
  if (!v) return undefined;
  const zeilen = await kontext.db
    .select({
      aktionId: aktion.id,
      erfasstAm: aktion.erfasstAm,
      person: person.anzeigename,
      rolle: aktion.rolle,
      herkunft: aktion.herkunft,
      aktionTyp: aktion.typ,
      objektTyp: historieneintrag.objektTyp,
      objektId: historieneintrag.objektId,
      feld: historieneintrag.feld,
      alterWert: historieneintrag.alterWert,
      neuerWert: historieneintrag.neuerWert,
      ereignisart: historieneintrag.ereignisart,
      uebergangId: historieneintrag.uebergangId,
      fachzeit: historieneintrag.fachzeit,
      korrekturVon: historieneintrag.korrekturVon,
    })
    .from(historieneintrag)
    .innerJoin(aktion, eq(aktion.id, historieneintrag.aktionId))
    .innerJoin(person, eq(person.id, aktion.personId))
    .where(eq(historieneintrag.vorgangId, v.id))
    .orderBy(asc(aktion.erfasstAm), asc(historieneintrag.aktionId), asc(historieneintrag.position));
  return zeilen as Historienzeile[];
}
