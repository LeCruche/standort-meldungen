/**
 * Drizzle-Schema (Umsetzungsplan, Abschnitt 4). P0 enthält die Grundtabellen:
 * Organisation, Vorgang, Aktion und Historie, Anfragekennungen, Demo-Einstellungen.
 * Jede weitere Phase ergänzt ihre Tabellen über eine eigene Migration.
 * Trigger (unveränderliche Historie, Zuständigkeitsprüfung) stehen in den SQL-Migrationen.
 */
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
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
      sql`${t.status} in ('NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN', 'ABGESCHLOSSEN', 'STORNIERT')`,
    ),
    check(
      'vorgang_storno_ausgangsstatus',
      sql`(${t.status} = 'STORNIERT') = (${t.stornoAusgangsstatus} is not null)
          and (${t.stornoAusgangsstatus} is null or ${t.stornoAusgangsstatus} in ('NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN'))`,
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

// ---------------------------------------------------------------- Reparaturschritt und Angebot (GR-REP-002, GR-REP-003, GR-REP-009)

export const reparaturschritt = pgTable(
  'reparaturschritt',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vorgangId: uuid('vorgang_id')
      .notNull()
      .references(() => vorgang.id),
    nummer: integer('nummer').notNull(),
    leistungsbeschreibung: text('leistungsbeschreibung').notNull(),
    vorherigerSchrittId: uuid('vorheriger_schritt_id'),
    angelegtAm: zeit('angelegt_am').notNull(),
  },
  (t) => [
    unique('reparaturschritt_nummer').on(t.vorgangId, t.nummer),
    /** Ziel des zusammengesetzten Fremdschlüssels von Angeboten: Schritt und Vorgang passen zusammen. */
    unique('reparaturschritt_vorgang').on(t.id, t.vorgangId),
    foreignKey({ name: 'reparaturschritt_vorheriger', columns: [t.vorherigerSchrittId, t.vorgangId], foreignColumns: [t.id, t.vorgangId] }),
    check('reparaturschritt_nummer_positiv', sql`${t.nummer} >= 1`),
    check('reparaturschritt_beschreibung', sql`length(trim(${t.leistungsbeschreibung})) > 0`),
  ],
);

export const angebot = pgTable(
  'angebot',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vorgangId: uuid('vorgang_id').notNull(),
    schrittId: uuid('schritt_id').notNull(),
    referenz: text('referenz').notNull(),
    anbieter: text('anbieter').notNull(),
    /** Pflicht (TK-01): vorbelegter Empfänger der Auftragsmail. */
    anbieterMail: text('anbieter_mail').notNull(),
    leistungsumfang: text('leistungsumfang').notNull(),
    betragCent: bigint('betrag_cent', { mode: 'number' }).notNull(),
    /** Postfach oder manuell angelegt (GR-REP-009, U-01). */
    herkunft: text('herkunft').notNull().default('MANUELL'),
    /** Fachlicher Eingang beim Verantwortlichen, getrennt von der Erfassung (GR-HIST-001). */
    eingangAm: zeit('eingang_am').notNull(),
    erfasstAm: zeit('erfasst_am').notNull(),
    bewertung: text('bewertung').notNull().default('UNGEPRUEFT'),
    abgelehnt: boolean('abgelehnt').notNull().default(false),
    ablehnungsgrund: text('ablehnungsgrund'),
  },
  (t) => [
    foreignKey({ name: 'angebot_schritt', columns: [t.schrittId, t.vorgangId], foreignColumns: [reparaturschritt.id, reparaturschritt.vorgangId] }),
    unique('angebot_referenz').on(t.vorgangId, t.referenz),
    index('angebot_schritt_idx').on(t.schrittId),
    check('angebot_bewertung', sql`${t.bewertung} in ('UNGEPRUEFT', 'GEEIGNET', 'UNGEEIGNET')`),
    check('angebot_herkunft', sql`${t.herkunft} in ('MANUELL', 'POSTFACH')`),
    check('angebot_betrag', sql`${t.betragCent} >= 0`),
    check('angebot_mail', sql`${t.anbieterMail} ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'`),
    check('angebot_pflichttexte', sql`length(trim(${t.anbieter})) > 0 and length(trim(${t.leistungsumfang})) > 0`),
    check(
      'angebot_ablehnung',
      sql`(${t.abgelehnt} and ${t.bewertung} = 'UNGEEIGNET' and length(trim(coalesce(${t.ablehnungsgrund}, ''))) > 0)
          or (not ${t.abgelehnt} and ${t.ablehnungsgrund} is null)`,
    ),
  ],
);

/** Angefragter Anbieter eines Schritts; dient der Zuordnung eingehender Angebotsmails (GR-INT-001). */
export const angefragterAnbieter = pgTable(
  'angefragter_anbieter',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vorgangId: uuid('vorgang_id').notNull(),
    schrittId: uuid('schritt_id').notNull(),
    anbieter: text('anbieter').notNull(),
    anbieterMail: text('anbieter_mail').notNull(),
    erfasstAm: zeit('erfasst_am').notNull(),
  },
  (t) => [
    foreignKey({ name: 'angefragter_anbieter_schritt', columns: [t.schrittId, t.vorgangId], foreignColumns: [reparaturschritt.id, reparaturschritt.vorgangId] }),
    index('angefragter_anbieter_mail_idx').on(t.anbieterMail),
    check('angefragter_anbieter_mail', sql`${t.anbieterMail} ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'`),
    check('angefragter_anbieter_name', sql`length(trim(${t.anbieter})) > 0`),
  ],
);

// ---------------------------------------------------------------- Aktion und Historie (GR-HIST-001 bis GR-HIST-003)

export const aktion = pgTable(
  'aktion',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Fortlaufende Nummer: eindeutige Reihenfolge auch bei gleicher Erfassungszeit. */
    laufnummer: bigint('laufnummer', { mode: 'number' }).generatedAlwaysAsIdentity().notNull().unique(),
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
    /** Abweichender fachlicher Ereigniszeitpunkt, getrennt von der Erfassung (GR-HIST-001, TE-06). */
    fachzeit: zeit('fachzeit'),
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
