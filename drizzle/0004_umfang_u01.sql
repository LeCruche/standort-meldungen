CREATE TABLE "angefragter_anbieter" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vorgang_id" uuid NOT NULL,
	"schritt_id" uuid NOT NULL,
	"anbieter" text NOT NULL,
	"anbieter_mail" text NOT NULL,
	"erfasst_am" timestamp with time zone NOT NULL,
	CONSTRAINT "angefragter_anbieter_mail" CHECK ("angefragter_anbieter"."anbieter_mail" ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'),
	CONSTRAINT "angefragter_anbieter_name" CHECK (length(trim("angefragter_anbieter"."anbieter")) > 0)
);
--> statement-breakpoint
ALTER TABLE "angebot" DROP CONSTRAINT "angebot_eingangsweg";--> statement-breakpoint
ALTER TABLE "vorgang" DROP CONSTRAINT "vorgang_status";--> statement-breakpoint
ALTER TABLE "vorgang" DROP CONSTRAINT "vorgang_storno_ausgangsstatus";--> statement-breakpoint
-- U-01: Status Offen heißt Neu, Angebote offen heißt Angebote einholen. Historieneinträge bleiben unverändert (GR-HIST-002).
UPDATE "vorgang" SET "status" = 'NEU' WHERE "status" = 'OFFEN';--> statement-breakpoint
UPDATE "vorgang" SET "status" = 'ANGEBOTE_EINHOLEN' WHERE "status" = 'ANGEBOTE_OFFEN';--> statement-breakpoint
UPDATE "vorgang" SET "storno_ausgangsstatus" = 'NEU' WHERE "storno_ausgangsstatus" = 'OFFEN';--> statement-breakpoint
UPDATE "vorgang" SET "storno_ausgangsstatus" = 'ANGEBOTE_EINHOLEN' WHERE "storno_ausgangsstatus" = 'ANGEBOTE_OFFEN';--> statement-breakpoint
-- Unsichere Zeitpunkte entfallen mit U-01; die Spalte war bisher nie befüllt.
ALTER TABLE "historieneintrag" ALTER COLUMN "fachzeit" SET DATA TYPE timestamp with time zone USING NULL;--> statement-breakpoint
ALTER TABLE "angefragter_anbieter" ADD CONSTRAINT "angefragter_anbieter_schritt" FOREIGN KEY ("schritt_id","vorgang_id") REFERENCES "public"."reparaturschritt"("id","vorgang_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "angefragter_anbieter_mail_idx" ON "angefragter_anbieter" USING btree ("anbieter_mail");--> statement-breakpoint
ALTER TABLE "angebot" DROP COLUMN "eingangsweg";--> statement-breakpoint
ALTER TABLE "vorgang" ADD CONSTRAINT "vorgang_status" CHECK ("vorgang"."status" in ('NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN', 'ABGESCHLOSSEN', 'STORNIERT'));--> statement-breakpoint
ALTER TABLE "vorgang" ADD CONSTRAINT "vorgang_storno_ausgangsstatus" CHECK (("vorgang"."status" = 'STORNIERT') = ("vorgang"."storno_ausgangsstatus" is not null)
          and ("vorgang"."storno_ausgangsstatus" is null or "vorgang"."storno_ausgangsstatus" in ('NEU', 'ANGEBOTE_EINHOLEN', 'ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT', 'ERGEBNIS_PRUEFEN')));