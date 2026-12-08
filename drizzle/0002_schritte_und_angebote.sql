CREATE TABLE "angebot" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vorgang_id" uuid NOT NULL,
	"schritt_id" uuid NOT NULL,
	"referenz" text NOT NULL,
	"anbieter" text NOT NULL,
	"anbieter_mail" text NOT NULL,
	"leistungsumfang" text NOT NULL,
	"betrag_cent" bigint NOT NULL,
	"eingangsweg" text NOT NULL,
	"eingang_am" timestamp with time zone NOT NULL,
	"erfasst_am" timestamp with time zone NOT NULL,
	"bewertung" text DEFAULT 'UNGEPRUEFT' NOT NULL,
	"abgelehnt" boolean DEFAULT false NOT NULL,
	"ablehnungsgrund" text,
	CONSTRAINT "angebot_referenz" UNIQUE("vorgang_id","referenz"),
	CONSTRAINT "angebot_bewertung" CHECK ("angebot"."bewertung" in ('UNGEPRUEFT', 'GEEIGNET', 'UNGEEIGNET')),
	CONSTRAINT "angebot_eingangsweg" CHECK ("angebot"."eingangsweg" in ('MAIL', 'TELEFON', 'DATEI', 'SONSTIGES')),
	CONSTRAINT "angebot_betrag" CHECK ("angebot"."betrag_cent" >= 0),
	CONSTRAINT "angebot_mail" CHECK ("angebot"."anbieter_mail" ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'),
	CONSTRAINT "angebot_pflichttexte" CHECK (length(trim("angebot"."anbieter")) > 0 and length(trim("angebot"."leistungsumfang")) > 0),
	CONSTRAINT "angebot_ablehnung" CHECK (("angebot"."abgelehnt" and "angebot"."bewertung" = 'UNGEEIGNET' and length(trim(coalesce("angebot"."ablehnungsgrund", ''))) > 0)
          or (not "angebot"."abgelehnt" and "angebot"."ablehnungsgrund" is null))
);
--> statement-breakpoint
CREATE TABLE "reparaturschritt" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vorgang_id" uuid NOT NULL,
	"nummer" integer NOT NULL,
	"leistungsbeschreibung" text NOT NULL,
	"vorheriger_schritt_id" uuid,
	"angelegt_am" timestamp with time zone NOT NULL,
	CONSTRAINT "reparaturschritt_nummer" UNIQUE("vorgang_id","nummer"),
	CONSTRAINT "reparaturschritt_vorgang" UNIQUE("id","vorgang_id"),
	CONSTRAINT "reparaturschritt_nummer_positiv" CHECK ("reparaturschritt"."nummer" >= 1),
	CONSTRAINT "reparaturschritt_beschreibung" CHECK (length(trim("reparaturschritt"."leistungsbeschreibung")) > 0)
);
--> statement-breakpoint
ALTER TABLE "angebot" ADD CONSTRAINT "angebot_schritt" FOREIGN KEY ("schritt_id","vorgang_id") REFERENCES "public"."reparaturschritt"("id","vorgang_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reparaturschritt" ADD CONSTRAINT "reparaturschritt_vorgang_id_vorgang_id_fk" FOREIGN KEY ("vorgang_id") REFERENCES "public"."vorgang"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reparaturschritt" ADD CONSTRAINT "reparaturschritt_vorheriger" FOREIGN KEY ("vorheriger_schritt_id","vorgang_id") REFERENCES "public"."reparaturschritt"("id","vorgang_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "angebot_schritt_idx" ON "angebot" USING btree ("schritt_id");