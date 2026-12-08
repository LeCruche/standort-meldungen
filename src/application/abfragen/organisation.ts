/** Lesemodelle für Personenwahl und Stammdaten (GR-ORG-003). */
import { asc, eq } from 'drizzle-orm';
import type { Zustaendigkeit } from '../../domain/rechte';
import type { Akteur, Rolle } from '../../domain/typen';
import { person, standort, themenbereich, zustaendigkeit } from '../../infrastructure/db/schema';
import type { Kontext } from '../kontext';

export interface DemoPerson {
  readonly id: string;
  readonly anzeigename: string;
  readonly rolle: Rolle;
}

export async function demoPersonen(kontext: Kontext): Promise<DemoPerson[]> {
  const zeilen = await kontext.db
    .select({ id: person.id, anzeigename: person.anzeigename, rolle: person.rolle })
    .from(person)
    .orderBy(asc(person.rolle), asc(person.anzeigename));
  return zeilen as DemoPerson[];
}

/** Löst die gewählte Demo-Person serverseitig auf; unbekannte Kennungen ergeben keinen Akteur. */
export async function akteurAufloesen(kontext: Kontext, personId: string | undefined): Promise<Akteur | undefined> {
  if (!personId) return undefined;
  const [p] = await kontext.db
    .select({ personId: person.id, anzeigename: person.anzeigename, rolle: person.rolle })
    .from(person)
    .where(eq(person.id, personId));
  return p as Akteur | undefined;
}

export async function zustaendigkeitsmatrix(kontext: Kontext): Promise<Zustaendigkeit[]> {
  return kontext.db
    .select({
      standortId: zustaendigkeit.standortId,
      themenbereichId: zustaendigkeit.themenbereichId,
      personId: zustaendigkeit.personId,
    })
    .from(zustaendigkeit);
}

export interface MatrixZeile {
  readonly standortId: string;
  readonly themenbereichId: string;
  readonly standort: string;
  readonly themenbereich: string;
  readonly person: string;
  readonly personId: string;
}

export async function zustaendigkeitenAnzeigen(kontext: Kontext): Promise<MatrixZeile[]> {
  return kontext.db
    .select({
      standortId: standort.id,
      themenbereichId: themenbereich.id,
      standort: standort.name,
      themenbereich: themenbereich.name,
      person: person.anzeigename,
      personId: person.id,
    })
    .from(zustaendigkeit)
    .innerJoin(standort, eq(standort.id, zustaendigkeit.standortId))
    .innerJoin(themenbereich, eq(themenbereich.id, zustaendigkeit.themenbereichId))
    .innerJoin(person, eq(person.id, zustaendigkeit.personId))
    .orderBy(asc(standort.id), asc(themenbereich.id));
}
