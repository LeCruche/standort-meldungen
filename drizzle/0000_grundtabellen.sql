CREATE TABLE "aktion" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"typ" text NOT NULL,
	"person_id" text NOT NULL,
	"rolle" text NOT NULL,
	"herkunft" text NOT NULL,
	"erfasst_am" timestamp with time zone NOT NULL,
	"anfrage_kennung" uuid,
	CONSTRAINT "aktion_rolle" CHECK ("aktion"."rolle" in ('GESCHAEFTSFUEHRUNG', 'VERANTWORTLICHE')),
	CONSTRAINT "aktion_herkunft" CHECK ("aktion"."herkunft" in ('MANUELL', 'MELDUNG'))
);
--> statement-breakpoint
CREATE TABLE "anfrage" (
	"kennung" uuid PRIMARY KEY NOT NULL,
	"person_id" text NOT NULL,
	"befehl" text NOT NULL,
	"ergebnis" jsonb,
	"erstellt_am" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "demo_einstellung" (
	"schluessel" text PRIMARY KEY NOT NULL,
	"wert" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "historieneintrag" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aktion_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"objekt_typ" text NOT NULL,
	"objekt_id" text NOT NULL,
	"vorgang_id" uuid,
	"feld" text,
	"alter_wert" jsonb,
	"neuer_wert" jsonb,
	"ereignisart" text NOT NULL,
	"uebergang_id" text,
	"fachzeit" jsonb,
	"korrektur_von" uuid,
	CONSTRAINT "historie_uebergang" CHECK ("historieneintrag"."uebergang_id" is null or "historieneintrag"."uebergang_id" ~ '^T-(0[1-9]|1[0-9]|2[01])$')
);
--> statement-breakpoint
CREATE TABLE "person" (
	"id" text PRIMARY KEY NOT NULL,
	"anzeigename" text NOT NULL,
	"rolle" text NOT NULL,
	"demodaten" boolean DEFAULT true NOT NULL,
	CONSTRAINT "person_rolle" CHECK ("person"."rolle" in ('GESCHAEFTSFUEHRUNG', 'VERANTWORTLICHE'))
);
--> statement-breakpoint
CREATE TABLE "referenz_zaehler" (
	"standort_id" text PRIMARY KEY NOT NULL,
	"letzte_nummer" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "standort" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "standort_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "themenbereich" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "themenbereich_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "vorgang" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"referenz" text NOT NULL,
	"standort_id" text NOT NULL,
	"themenbereich_id" text NOT NULL,
	"verantwortlich_id" text NOT NULL,
	"beschreibung" text NOT NULL,
	"status" text NOT NULL,
	"storno_ausgangsstatus" text,
	"angelegt_am" timestamp with time zone NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "vorgang_referenz_unique" UNIQUE("referenz"),
	CONSTRAINT "vorgang_status" CHECK ("vorgang"."status" in ('OFFEN', 'ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN', 'ABGESCHLOSSEN', 'STORNIERT')),
	CONSTRAINT "vorgang_storno_ausgangsstatus" CHECK (("vorgang"."status" = 'STORNIERT') = ("vorgang"."storno_ausgangsstatus" is not null)
          and ("vorgang"."storno_ausgangsstatus" is null or "vorgang"."storno_ausgangsstatus" in ('OFFEN', 'ANGEBOTE_OFFEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN'))),
	CONSTRAINT "vorgang_beschreibung" CHECK (length(trim("vorgang"."beschreibung")) > 0),
	CONSTRAINT "vorgang_version" CHECK ("vorgang"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "zustaendigkeit" (
	"standort_id" text NOT NULL,
	"themenbereich_id" text NOT NULL,
	"person_id" text NOT NULL,
	CONSTRAINT "zustaendigkeit_pk" PRIMARY KEY("standort_id","themenbereich_id")
);
--> statement-breakpoint
ALTER TABLE "aktion" ADD CONSTRAINT "aktion_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anfrage" ADD CONSTRAINT "anfrage_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historieneintrag" ADD CONSTRAINT "historieneintrag_aktion_id_aktion_id_fk" FOREIGN KEY ("aktion_id") REFERENCES "public"."aktion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historieneintrag" ADD CONSTRAINT "historieneintrag_vorgang_id_vorgang_id_fk" FOREIGN KEY ("vorgang_id") REFERENCES "public"."vorgang"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referenz_zaehler" ADD CONSTRAINT "referenz_zaehler_standort_id_standort_id_fk" FOREIGN KEY ("standort_id") REFERENCES "public"."standort"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vorgang" ADD CONSTRAINT "vorgang_standort_id_standort_id_fk" FOREIGN KEY ("standort_id") REFERENCES "public"."standort"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vorgang" ADD CONSTRAINT "vorgang_themenbereich_id_themenbereich_id_fk" FOREIGN KEY ("themenbereich_id") REFERENCES "public"."themenbereich"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vorgang" ADD CONSTRAINT "vorgang_verantwortlich_id_person_id_fk" FOREIGN KEY ("verantwortlich_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zustaendigkeit" ADD CONSTRAINT "zustaendigkeit_standort_id_standort_id_fk" FOREIGN KEY ("standort_id") REFERENCES "public"."standort"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zustaendigkeit" ADD CONSTRAINT "zustaendigkeit_themenbereich_id_themenbereich_id_fk" FOREIGN KEY ("themenbereich_id") REFERENCES "public"."themenbereich"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zustaendigkeit" ADD CONSTRAINT "zustaendigkeit_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "historie_vorgang_idx" ON "historieneintrag" USING btree ("vorgang_id");--> statement-breakpoint
CREATE INDEX "historie_objekt_idx" ON "historieneintrag" USING btree ("objekt_typ","objekt_id");--> statement-breakpoint
CREATE INDEX "vorgang_verantwortlich_idx" ON "vorgang" USING btree ("verantwortlich_id");