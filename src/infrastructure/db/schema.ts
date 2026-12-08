/**
 * Drizzle-Schema (Umsetzungsplan, Abschnitt 4). P0 enthält die Grundtabellen:
 * Organisation, Vorgang, Aktion und Historie, Anfragekennungen, Demo-Einstellungen.
 * Jede weitere Phase ergänzt ihre Tabellen über eine eigene Migration.
 * Trigger (unveränderliche Historie, Zuständigkeitsprüfung) stehen in den SQL-Migrationen.
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

const zeit = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

// ---------------------------------------------------------------- Organisation (GR-ORG-002, GR-ORG-003)

export const standort = pgTable('standort', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
});

export const themenbereich = pgTable('themenbereich', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
});

export const person = pgTable(
  'person',
  {
    id: text('id').primaryKey(),
    anzeigename: text('anzeigename').notNull(),
    rolle: text('rolle').notNull(),
    demodaten: boolean('demodaten').notNull().default(true),
  },
  (t) => [check('person_rolle', sql`${t.rolle} in ('GESCHAEFTSFUEHRUNG', 'VERANTWORTLICHE')`)],
);

export const zustaendigkeit = pgTable(
  'zustaendigkeit',
  {
    standortId: text('standort_id')
      .notNull()
      .references(() => standort.id),
    themenbereichId: text('themenbereich_id')
      .notNull()
      .references(() => themenbereich.id),
    personId: text('person_id')
      .notNull()
      .references(() => person.id),
  },
  (t) => [primaryKey({ name: 'zustaendigkeit_pk', columns: [t.standortId, t.themenbereichId] })],
);

// ---------------------------------------------------------------- Vorgang (GR-REP-016, GR-REP-018)

export const vorgang = pgTable(
  'vorgang',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    referenz: text('referenz').notNull().unique(),
    standortId: text('standort_id')
      .notNull()
      .references(() => standort.id),
    themenbereichId: text('themenbereich_id')
      .notNull()
      .references(() => themenbereich.id),
    verantwortlichId: text('verantwortlich_id')
      .notNull()
      .references(() => person.id),
    beschreibung: text('beschreibung').notNull(),
    status: text('status').notNull(),
    /** Ausgangsstatus der aktuellen Stornierung; gesetzt genau im Status Storniert. */
    stornoAusgangsstatus: text('storno_ausgangsstatus'),
    angelegtAm: zeit('angelegt_am').notNull(),
    version: integer('version').notNull().default(1),
  },
  (t) => [
    check(
      'vorgang_status',
      sql`${t.status} in ('OFFEN', 'ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN', 'ABGESCHLOSSEN', 'STORNIERT')`,
    ),
    check(
      'vorgang_storno_ausgangsstatus',
      sql`(${t.status} = 'STORNIERT') = (${t.stornoAusgangsstatus} is not null)
          and (${t.stornoAusgangsstatus} is null or ${t.stornoAusgangsstatus} in ('OFFEN', 'ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN'))`,
    ),
    check('vorgang_beschreibung', sql`length(trim(${t.beschreibung})) > 0`),
    check('vorgang_version', sql`${t.version} >= 1`),
    index('vorgang_verantwortlich_idx').on(t.verantwortlichId),
  ],
);

/** Laufende Nummer je Standort für Referenzen `D-<STANDORT>-<nn>` (Plan, Abschnitt 9). */
export const referenzZaehler = pgTable('referenz_zaehler', {
  standortId: text('standort_id')
    .primaryKey()
    .references(() => standort.id),
  letzteNummer: integer('letzte_nummer').notNull().default(0),
});

// ---------------------------------------------------------------- Aktion und Historie (GR-HIST-001 bis GR-HIST-003)

export const aktion = pgTable(
  'aktion',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    typ: text('typ').notNull(),
    personId: text('person_id')
      .notNull()
      .references(() => person.id),
    /** Damalige Rolle, unabhängig vom späteren Personenwert (GR-ORG-003). */
    rolle: text('rolle').notNull(),
    herkunft: text('herkunft').notNull(),
    erfasstAm: zeit('erfasst_am').notNull(),
    anfrageKennung: uuid('anfrage_kennung'),
  },
  (t) => [
    check('aktion_rolle', sql`${t.rolle} in ('GESCHAEFTSFUEHRUNG', 'VERANTWORTLICHE')`),
    check('aktion_herkunft', sql`${t.herkunft} in ('MANUELL', 'MELDUNG')`),
  ],
);

export const historieneintrag = pgTable(
  'historieneintrag',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    aktionId: uuid('aktion_id')
      .notNull()
      .references(() => aktion.id),
    /** Reihenfolge innerhalb der Aktion. */
    position: integer('position').notNull(),
    objektTyp: text('objekt_typ').notNull(),
    objektId: text('objekt_id').notNull(),
    vorgangId: uuid('vorgang_id').references(() => vorgang.id),
    feld: text('feld'),
    alterWert: jsonb('alter_wert'),
    neuerWert: jsonb('neuer_wert'),
    ereignisart: text('ereignisart').notNull(),
    uebergangId: text('uebergang_id'),
    /** Abweichender fachlicher Ereigniszeitpunkt als unsicherer Zeitpunkt (TE-06). */
    fachzeit: jsonb('fachzeit'),
    korrekturVon: uuid('korrektur_von'),
  },
  (t) => [
    check('historie_uebergang', sql`${t.uebergangId} is null or ${t.uebergangId} ~ '^T-(0[1-9]|1[0-9]|2[01])$'`),
    index('historie_vorgang_idx').on(t.vorgangId),
    index('historie_objekt_idx').on(t.objektTyp, t.objektId),
  ],
);

// ---------------------------------------------------------------- Technische Tabellen

/**
 * Anfragekennung je Formularabsendung: Ein erneut gesendetes Formular erhält die
 * bisherige Antwort, statt die Aktion ein zweites Mal auszuführen (Plan 3, Grundsatz 5).
 */
export const anfrage = pgTable('anfrage', {
  kennung: uuid('kennung').primaryKey(),
  personId: text('person_id')
    .notNull()
    .references(() => person.id),
  befehl: text('befehl').notNull(),
  ergebnis: jsonb('ergebnis'),
  erstelltAm: zeit('erstellt_am').notNull(),
});

/** Demo-Einstellungen, z. B. die Demo-Uhr (TE-07). */
export const demoEinstellung = pgTable('demo_einstellung', {
  schluessel: text('schluessel').primaryKey(),
  wert: jsonb('wert').notNull(),
});
