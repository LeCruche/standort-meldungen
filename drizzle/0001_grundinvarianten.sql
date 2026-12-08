-- Invarianten, die die Datenbank zusätzlich zur Anwendung absichert (Umsetzungsplan, Abschnitt 4).

-- Historie ist unveränderlich: Aktionen und Historieneinträge dürfen weder geändert noch gelöscht werden (GR-HIST-002).
CREATE FUNCTION historie_unveraenderlich() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Historie ist unveränderlich: % auf % ist nicht erlaubt', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'integrity_constraint_violation';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER aktion_unveraenderlich BEFORE UPDATE OR DELETE ON aktion
  FOR EACH ROW EXECUTE FUNCTION historie_unveraenderlich();
--> statement-breakpoint
CREATE TRIGGER historieneintrag_unveraenderlich BEFORE UPDATE OR DELETE ON historieneintrag
  FOR EACH ROW EXECUTE FUNCTION historie_unveraenderlich();
--> statement-breakpoint

-- Zuständigkeiten der Matrix gehören ausschließlich Verantwortlichen (GR-ORG-002, GR-ORG-004).
CREATE FUNCTION zustaendigkeit_pruefen() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM person WHERE id = NEW.person_id AND rolle = 'VERANTWORTLICHE') THEN
    RAISE EXCEPTION 'Zuständigkeit nur für Verantwortliche: %', NEW.person_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER zustaendigkeit_pruefen BEFORE INSERT OR UPDATE ON zustaendigkeit
  FOR EACH ROW EXECUTE FUNCTION zustaendigkeit_pruefen();
--> statement-breakpoint

-- Ein Vorgang gehört einer Verantwortlichen mit Zuständigkeit an seinem Standort:
-- aus der Matrix oder aus Übernahme bzw. Übertragung eines Klärungsfalls (GR-ORG-002, GR-ORG-005).
CREATE FUNCTION vorgang_verantwortlich_pruefen() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM person WHERE id = NEW.verantwortlich_id AND rolle = 'VERANTWORTLICHE') THEN
    RAISE EXCEPTION 'Verantwortlich kann nur eine Verantwortliche sein: %', NEW.verantwortlich_id
      USING ERRCODE = 'check_violation';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM zustaendigkeit WHERE person_id = NEW.verantwortlich_id AND standort_id = NEW.standort_id) THEN
    RAISE EXCEPTION 'Person % hat keine Zuständigkeit am Standort %', NEW.verantwortlich_id, NEW.standort_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER vorgang_verantwortlich_pruefen BEFORE INSERT OR UPDATE OF verantwortlich_id, standort_id ON vorgang
  FOR EACH ROW EXECUTE FUNCTION vorgang_verantwortlich_pruefen();
--> statement-breakpoint

-- Standort, Themenbereich und Referenz eines Vorgangs sind nach der Anlage fest.
CREATE FUNCTION vorgang_stammfelder_fest() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.referenz IS DISTINCT FROM OLD.referenz
     OR NEW.standort_id IS DISTINCT FROM OLD.standort_id
     OR NEW.angelegt_am IS DISTINCT FROM OLD.angelegt_am THEN
    RAISE EXCEPTION 'Referenz, Standort und Anlagezeitpunkt eines Vorgangs sind unveränderlich'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER vorgang_stammfelder_fest BEFORE UPDATE ON vorgang
  FOR EACH ROW EXECUTE FUNCTION vorgang_stammfelder_fest();
