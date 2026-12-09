# Technischer Umsetzungsplan

**Stand:** 08.12.2026 · **Status:** in Umsetzung, P0 und P1 abgeschlossen und an den mit U-01 reduzierten Umfang angepasst · **Grundlage:** fachliche Spezifikation in diesem Repository

Dieser Plan übersetzt die fachliche Spezifikation in Architektur, Datenhaltung, Umsetzungsreihenfolge und Teststrategie. Er wiederholt keine Regeln, sondern verweist auf ihre IDs (`GR-*`, `ANF-*`, `SZ-*`, `T-*`, `O-*`, `U-01`, `U-02`). Neu hinzu kommen technische Entscheidungen (`TE-*`) und technische Festlegungen (`TK-*`). Fachlich maßgeblich bleiben die [Geschäftsregeln](geschaeftsregeln.md): Bei Widersprüchen gilt die Spezifikation, und dieser Plan wird angepasst.

## 1. Kurzfassung

- **Stack:** Web-Anwendung in TypeScript mit Next.js und PostgreSQL. Der fachliche Kern ist eine reine Bibliothek ohne Datenbank- oder Framework-Abhängigkeit und dadurch vollständig automatisiert testbar.
- **Ein Weg für Änderungen:** Jede fachliche Änderung läuft über einen Befehl: Rechte prüfen, Regeln prüfen, Änderung und Historie in einer Transaktion schreiben. Excel-Import und Postfach verwenden dieselben Befehle wie die Oberfläche.
- **Status nur über Übergänge:** Der Status ändert sich ausschließlich über die 18 Übergänge des Statusmodells. Eine allgemeine Funktion „Status setzen“ gibt es nicht.
- **Mail als Arbeitsweg:** Die Plattform strukturiert und dokumentiert (Leitlinie, U-02): Sie versendet Anfrage- und Auftragsmails und ordnet Antworten im Postfach zu. Versand und Postfach werden im Prototyp simuliert (O-05); eine produktive Schnittstelle ersetzt später nur den Adapter.
- **Abnahme als Code:** Jedes der 42 Abnahmeszenarien wird ein automatisierter Test mit derselben ID. Ein CI-Check meldet Szenarien, Anforderungen und Übergänge ohne Test.
- **Vorgehen:** Phasen P0 bis P8; P0 und P1 sind fertig. Der Geschäftsfall `D-NORD-01` ist nach P4 durchgängig vorführbar (mit manuell angelegten Angeboten), vollständig mit Postfach nach P7. Restaufwand nach U-01: etwa 24 bis 31 Personentage klassisch beziehungsweise 25 bis 40 Stunden eigener Aufwand bei KI-Umsetzung (Abschnitt 11).

## 2. Technische Entscheidungen

| ID | Entscheidung | Begründung | Verworfen |
| --- | --- | --- | --- |
| TE-01 | TypeScript durchgängig, Node.js 22 oder neuer | Ein Typsystem für Kern, Server und Oberfläche. Status, Ergebnisse und Ablehnungsgründe sind geschlossene Union-Typen; ungültige Werte fallen beim Kompilieren auf. | Python mit Django |
| TE-02 | Next.js (App Router), serverseitig gerenderte Seiten, Formulare über Server Actions | Die Anwendung besteht überwiegend aus Formularen, Tabellen und Detailseiten. Rechte werden ausschließlich serverseitig geprüft. | Getrennte Single-Page-App mit REST-API |
| TE-03 | PostgreSQL 17 mit Drizzle ORM (node-postgres) und versionierten Migrationen; lokal nativ (Homebrew) oder über Docker Compose mit denselben Zugangsdaten. *Entschieden am 29.11.2026, lokale Variante ohne Docker am 08.12.2026.* | Dieselbe Datenbank in Entwicklung, Test, CI und Demo-Hosting. CHECK-Bedingungen, partielle Unique-Indizes, Trigger und Zeilensperren sichern Invarianten und gleichzeitige Zugriffe zusätzlich ab. | SQLite |
| TE-04 | Zustandstabellen mit unveränderlicher Historie, kein Event Sourcing | Abfragen für Übersicht und Export bleiben einfach. Die Vollständigkeit der Historie erzwingt die Unit of Work (Abschnitt 3). | Event Sourcing |
| TE-05 | Beträge als ganze Cent, Freigabegrenze als `> 1.000.000 Cent` | Keine Rundungsfehler an der Grenze von genau 10.000 € (SZ-REP-004) | Gleitkommazahlen |
| TE-06 | Zeitpunkte in UTC speichern, in Europe/Vienna anzeigen. Fachliche Zeitpunkte (Angebotseingang, externe Erteilung) werden getrennt vom Erfassungszeitpunkt gespeichert. | GR-HIST-001. Unsichere Zeiträume entfallen mit U-01. | Ein einzelnes Datumsfeld je Ereignis |
| TE-07 | Uhr als austauschbarer Port; im Demomodus einstellbare Demo-Uhr | Szenarien mit festen Zeitpunkten im November 2026 sind reproduzierbar. | Systemzeit direkt im Code |
| TE-08 | Excel lesen und schreiben mit ExcelJS | Eine Bibliothek für Import und Export, Zeilenbezug für Fundstellen | — |
| TE-09 | Ports `MailVersand` und `Postfach`. Demo-Umsetzungen: simulierter Versand mit wählbarem Ergebnis (Erfolg, Fehler) und ein Postfach aus `.eml`-Dateien in `demo/postfach/` | Der Mailverkehr ist für den Prototyp simuliert (O-05); die fachlichen Ergebnisse sind festgelegt und damit testbar. Später SMTP beziehungsweise eine Anbieter-API und IMAP oder eine Mailschnittstelle. | Direkte Anbindung eines Anbieters im Prototyp |
| TE-10 | Zuordnung und Vorbelegung regelbasiert: Vorgangsreferenz im Betreff, Absenderadresse, Betragserkennung im Text. Keine KI-Extraktion im Prototyp | Vorschläge müssen nachvollziehbar sein und dürfen keine Werte erfinden (GR-INT-002). | KI-gestützte Extraktion, später als zusätzlicher Vorschlagsgeber denkbar |
| TE-11 | Vitest für Kern, Befehle und Szenarien; Playwright für Pfade in der Oberfläche ab P1; CI über GitHub Actions mit PostgreSQL-Dienstcontainer | Alle Szenarien und Browserpfade laufen bei jedem Push. | — |

## 3. Architektur

```mermaid
flowchart LR
    UI["Oberfläche<br/>Seiten, Formulare, Personenwahl"]
    IMP["Import<br/>Excel-Vorgangsliste, Postfach"]
    CMD["Befehle<br/>eine fachliche Aktion je Befehl"]
    QRY["Abfragen<br/>Übersicht, Detail, Export"]
    DOM["Domänenkern<br/>Status, Kosten, Freigabe, Rechte"]
    UOW["Unit of Work<br/>Transaktion und Historie"]
    DB[("PostgreSQL")]
    PORTS["Ports<br/>Mailversand, Postfach, Uhr"]
    UI --> CMD
    UI --> QRY
    IMP --> CMD
    CMD --> DOM
    QRY --> DOM
    CMD --> UOW --> DB
    QRY --> DB
    CMD --> PORTS
    IMP --> PORTS
```

| Schicht | Verantwortung |
| --- | --- |
| Domänenkern `src/domain` | Typen, Statusmaschine, Kostenberechnung, Freigabedeckung, Rechte, nächste Aktion. Reine Funktionen ohne Datenbank, Netz oder Framework. Jede Entscheidung liefert entweder Änderungen oder einen Ablehnungsgrund. |
| Anwendung `src/application` | Ein Befehl je fachlicher Aktion: Akteur bestimmen, Vorgang mit Version laden und sperren, Rechte prüfen, Domänenentscheidung einholen, über die Unit of Work schreiben. Abfragen liefern Lesemodelle, immer über die Sichtbarkeitsfunktion. |
| Infrastruktur `src/infrastructure` | Drizzle-Schema, Excel-Leser und -Schreiber, Mail-Adapter, Postfach, Uhr, Demo-Stammdaten |
| Oberfläche `src/app` | Seiten und Formulare. Ruft ausschließlich Befehle und Abfragen auf, nie die Datenbank direkt. |

**Grundsätze**

1. **Ein Weg für Änderungen.** Import und Postfach rufen dieselben Befehle wie die Oberfläche, nur mit einer Quelle statt „manuelle Aktion“. Damit gelten dieselben Regeln und Rechte (GR-REP-001, GR-INT-002).
2. **Keine Änderung ohne Historie.** Die Unit of Work schreibt jede Änderung mit feldgenauen Historieneinträgen einer gemeinsamen Aktion in einer Transaktion. Schreibzugriffe gibt es nur innerhalb einer Unit of Work.
3. **Abgeleitet statt gespeichert.** Kosten, nächste Aktion, Verspätung von Angeboten, letzte Änderung, Vorgangsfreigabe, Ausgangswert, Mehrkosten und zulässige Wiederöffnungsziele werden berechnet.
4. **Rechte doppelt serverseitig.** Jede Abfrage filtert über die Sichtbarkeitsfunktion, jeder Befehl prüft das Bearbeitungsrecht. Die Oberfläche blendet unerlaubte Aktionen nur zusätzlich aus.
5. **Sperren gegen Doppelaktionen.** Jeder Befehl trägt die erwartete Vorgangsversion und sperrt die Vorgangszeile (`SELECT … FOR UPDATE`). Eine Anfragekennung je Formularabsendung sorgt dafür, dass ein erneut gesendetes Formular die bisherige Antwort erhält, statt die Aktion ein zweites Mal auszuführen.

Die Schichtgrenzen prüft ein Architekturtest (dependency-cruiser) in der CI.

```text
src/
  domain/          Typen, Statusmaschine, Kosten, Freigabe, Rechte, nächste Aktion (ohne I/O)
  application/     Befehle, Abfragen, Unit of Work, Historie
  infrastructure/  Drizzle-Schema, Excel, Mail-Adapter, Postfach, Uhr, Demo-Stammdaten und Seed
  app/             Next.js-Seiten und Formulare
  config/          Konstanten wie Freigabegrenze (10.000 €) und Abweichungsschwelle (20 %)
drizzle/           versionierte SQL-Migrationen, Trigger als eigene SQL-Migrationen
demo/              demo-vorgaenge.xlsx, postfach/*.eml
tests/
  domain/          Regel- und Tabellentests
  invarianten/     Datenbank-Invarianten direkt gegen PostgreSQL
  application/     Befehle mit Negativtests, Unit of Work, Sichtbarkeit, Uhr
  szenarien/       SZ-*.test.ts, ein Test je Abnahmeszenario
  hilfen/          Testdatenbanken, Testwelt, Builder, Szenario-Harness
  e2e/             Playwright
scripts/           Migration, Seed, Demo-Reset, Rückverfolgbarkeitsprüfung
projektstand.json  zuletzt abgeschlossene Phase für die Rückverfolgbarkeitsprüfung
```

## 4. Datenhaltung

Das [fachliche Datenmodell](datenmodell.md) wird nahezu eins zu eins als Tabellen umgesetzt. Jede Phase legt die Tabellen an, die sie braucht, mit einer eigenen Migration. Die Datenbank sichert die wichtigsten Invarianten zusätzlich zur Anwendung ab.

| Tabelle | Wesentliche Felder | Absicherung in der Datenbank | Phase |
| --- | --- | --- | --- |
| `person`, `standort`, `themenbereich`, `zustaendigkeit` | Seed-Daten, Rolle fest an der Person | Primärschlüssel (Standort, Themenbereich); Zuständigkeit nur für Verantwortliche | P0 |
| `vorgang`, `referenz_zaehler` | Referenz, Standort, Themenbereich, Verantwortliche, Beschreibung, Status, Ausgangsstatus der aktuellen Stornierung, Anlagezeit, Version | CHECK auf die sieben Statuswerte; Ausgangsstatus genau bei Storniert; Verantwortliche mit Zuständigkeit am Standort; Referenz und Standort unveränderlich | P0 |
| `aktion`, `historieneintrag` | Aktion mit Laufnummer, Typ, Person, damaliger Rolle, Herkunft, Erfassungszeit. Eintrag mit Objekt, Vorgang, Feld, altem/neuem Wert, Ereignisart, Übergangs-ID, Fachzeit, Quelle (Importzeile oder Postfachmail) | Trigger verbieten UPDATE und DELETE | P0, Quellenbezug P7 |
| `anfrage`, `demo_einstellung` | Anfragekennungen mit gespeichertem Ergebnis; Demo-Uhr | — | P0 |
| `reparaturschritt` | Vorgang, Nummer, Leistungsbeschreibung, vorheriger Schritt; ab P2 Auswahl (Angebot, Zeit, Person, Rolle, Freigabebezug); ab P4 Ergebnis (positiv/negativ, Grund, Person, Rolle, Zeit) | UNIQUE(Vorgang, Nummer); Auswahl nur einmal setzbar | P1, P2, P4 |
| `angebot` | Schritt, Referenz, Anbieter, Anbieter-Mail, Leistungsumfang, Betrag, Eingang, Erfassung, Herkunft (manuell/Postfach), Postfachmail, Bewertung, Ablehnung | Zusammengesetzter Fremdschlüssel (Schritt, Vorgang); Ablehnung nur bei Ungeeignet mit Grund | P1 |
| `angefragter_anbieter` | Schritt, Anbieter-Mail, Anbieterbezeichnung, Zeit, Quelle (versendete Anfragemail oder Importzeile) | Mail-CHECK; keine eigene Eingabe | P1 (Tabelle), befüllt ab P3 |
| `freigabeanfrage`, `freigabeentscheidung` | Anfrage mit Rahmen, Umfang, vorgemerktem Angebot oder Direktreparatur, Zustand; Entscheidung mit Art, Person, damaliger Rolle, Zeit, Ergebnis, Rahmen, Begründung | Höchstens eine offene Anfrage je Vorgang (TK-06); Zustimmung nur mit Rahmen, Ablehnung nur mit Grund | P2 |
| `nachricht`, `versandversuch` | Art (Anfragemail, Auftragsmail), Empfänger, Betreff, Inhalt, Schritt, Bezug auf Auswahl oder Direktreparatur, Zustand, Message-ID nach Versand; Versuch mit Bestätigung, Ergebnis, Zeit | Je Auswahl beziehungsweise Direktreparatur höchstens ein Auftragsmailentwurf | P2, P3 |
| `direktreparatur` | Schritt, Anbieter, Anbieter-Mail, Umfang, Betrag, Zustand, Freigabebezug | Höchstens eine nicht abgelehnte je Schritt; nicht zusammen mit einer Auswahl im selben Schritt | P3 |
| `auftrag`, `termin` | Auftrag mit Schritt, Anbieter, Mail, Umfang, Betrag (beim Altbestand optional), Erteilungsart, Erteilung, Nachweis, Freigabebezug, Angebot oder Direktreparatur, Zustand; Termin mit Beginn und Gültigkeit | UNIQUE(Schritt); partieller UNIQUE(Vorgang) für Zustand „aktiv“; partieller UNIQUE(Auftrag) für den aktuellen Termin | P3 |
| `excel_import`, `importzeile` | Import mit Datei, Prüfsumme, Person, Zeit; Zeile mit Nummer, Originalwerten, Zustand, Hinweisen, zuständiger Person, Klärungsfall-Zuweisung, angelegtem Vorgang | UNIQUE(Prüfsumme); UNIQUE(Import, Zeilennummer) | P7 |
| `postfachmail` | Message-ID, In-Reply-To, Absender, Zeitpunkt, Betreff, Text, Original, Zustand, zugeordneter Vorgang und Schritt mit Art, beantwortete Anfragemail, Angebot, Verwerfungsgrund | UNIQUE(Message-ID) | P7 |

**Ergänzungen**

- Mit der Anlage eines Vorgangs entsteht Schritt 1; seine Leistungsbeschreibung ist zunächst die Vorgangsbeschreibung. Der aktuelle Schritt ist der mit der höchsten Nummer.
- Angebote tragen eine Referenz je Vorgang. Ohne Eingabe vergibt die Anwendung `A-1`, `A-2` usw.
- Aktionen tragen eine fortlaufende Laufnummer und entstehen erst mit ihrem ersten Historieneintrag, also nach den Sperren des Befehls. So entspricht die Reihenfolge der Historie der tatsächlichen Reihenfolge.
- Kosten werden nicht gespeichert, sondern aus `auftrag.betrag` summiert (GR-REP-010). Vorgangsfreigabe, Ausgangswert, Mehrkosten und Kostenabweichung sind Abfragen über Aufträge, Auswahlen, Direktreparaturen und Entscheidungen.
- Die Rolle wird an jeder Aktion und Entscheidung als damaliger Wert gespeichert (GR-ORG-003). Statuswechsel tragen ihre Übergangs-ID in der Historie.
- Ein als storniert importierter Vorgang erhält `NEU` als Ausgangsstatus der Stornierung; damit ergibt sich die Wiederöffnungsobergrenze Neu ohne Sonderfall (GR-REP-022).

## 5. Fachlicher Kern

### 5.1 Statusmaschine und Befehle

Die Übergangstabelle aus dem [Statusmodell](statusmodell.md) steht als Daten im Code; jeder Eintrag hat genau einen Ausgangs- und einen Zielstatus. Ein Domänentest prüft alle 49 Statuspaare: genau die 18 vorgesehenen sind erlaubt.

| Befehl | Statuswirkung | Wichtigste Prüfungen | Regeln |
| --- | --- | --- | --- |
| Vorgang anlegen | Anlage in Neu (T-01) mit Schritt 1 | Pflichtangaben; zuständig ist die handelnde Person | GR-REP-001, GR-ORG-002 |
| Anfragemail erstellen, bearbeiten und absenden | T-03 beim ersten erfolgreichen Versand aus Neu, sonst keine | nur in Neu und Angebote einholen; Empfänger Pflicht, je Anbieter eine Mail; Erfolg vermerkt den angefragten Anbieter | GR-INT-007, GR-REP-009, GR-REP-016 |
| Angebot anlegen (manuell) | T-03 aus Neu, sonst keine | Pflichtangaben (TK-01), Eingang nicht in der Zukunft, Schrittbezug; nach Beauftragung des Schritts bleibt das Angebot Ungeprüft und verspätet | GR-REP-009 |
| Angebot bewerten oder ablehnen | keine | aktueller Schritt, nicht gesperrt; Ablehnung nur bei Ungeeignet mit Grund (TK-10) | GR-REP-003 |
| Freigabe anfragen (Angebot oder Direktreparatur) | keine | keine Vorgangsfreigabe, geplante Gesamtkosten über 10.000 €, keine andere offene Anfrage (TK-06) | GR-REP-006, GR-REP-008, GR-REP-023 |
| Anfrage zurückziehen | keine | nur offene Anfrage | GR-REP-008 |
| Freigabe entscheiden *(nur Geschäftsführung)* | keine | Zustimmung mit Rahmen; Ablehnung nur mit Grund | GR-REP-006, GR-REP-012 |
| Angebot fest auswählen | T-18 | geeignet, aktueller Schritt, keine Auswahl und keine Direktreparatur im Schritt, ausreichende Freigabe; erzeugt genau einen Auftragsmailentwurf | GR-REP-004–008, GR-REP-023, GR-INT-007 |
| Direktreparatur planen | keine | nur in Neu oder nach negativem Ergebnis (neuer Schritt, TK-08); Freigabe wie bei der Auswahl; ohne ausreichende Freigabe Zustand „Freigabe angefragt“ mit Anfrage (TK-11); freigegeben erzeugt einen Auftragsmailentwurf | GR-REP-015, GR-REP-006, GR-INT-007 |
| Auftragsmailentwurf bearbeiten | keine | nur Empfänger, Betreff, Inhalt | GR-INT-007 |
| Auftragsmail absenden | T-05, T-04 oder T-09 bei Erfolg | ausdrückliche Bestätigung; erneut Freigabe und „kein aktiver Auftrag“ prüfen | GR-INT-008 |
| Externe Erteilung dokumentieren | T-05, T-04 oder T-09 | ausreichende Freigabe (TK-04), tatsächlicher Zeitpunkt, Nachweis; Entwurf danach nicht mehr versendbar | GR-REP-014, GR-INT-008 |
| Termin setzen oder ändern | keine | nur am Auftrag; frühere Version bleibt | GR-REP-020 |
| Durchführung melden | T-06 | aktiver Auftrag; danach durchgeführt | GR-REP-016 |
| Ergebnis negativ bewerten | keine | Grund ist Pflicht | GR-REP-017 |
| Erfolg bestätigen | T-07 | kein aktiver Auftrag | GR-REP-017 |
| Zu Angebote einholen zurückkehren | T-08 | negatives Ergebnis mit Grund; legt neuen Schritt an | GR-REP-017 |
| Stornieren | T-10 bis T-13, T-20 | aktiver Auftrag nur mit Beendigungsnachweis (TK-07); Ausgangsstatus wird gespeichert | GR-REP-018 |
| Wieder öffnen | T-14 bis T-17, T-21 | Ziel höchstens der Ausgangsstatus; Nachweise je Ziel (TK-05) | GR-REP-022 |
| Klärungsfall zu sich nehmen / übertragen | keine | Zuständigkeit am Standort; Übertragen nur Geschäftsführung | GR-ORG-005 |
| Importzeile übernehmen | T-01 | Zuständigkeit, gültiger Status, Pflichtangaben; ab Beauftragt Bestandsauftrag | GR-INT-001–003 |
| Postfach abrufen, Mail zuordnen, übernehmen oder verwerfen | über „Angebot anlegen“ | Zuordnung eindeutig; nur eigene Vorgänge; bestätigte Angebotsdaten | GR-INT-001, GR-INT-002, GR-INT-004 |

Alle operativen Befehle stehen ausschließlich der dem Vorgang zugeordneten verantwortlichen Person offen. „Freigabe entscheiden“ und „Klärungsfall übertragen“ stehen ausschließlich der Geschäftsführung offen. Abgelehnte Befehle ändern nichts und liefern einen Ablehnungsgrund, etwa `FREIGABE_FEHLT`, `AUSWAHL_GESPERRT`, `AKTIVER_AUFTRAG_VORHANDEN` oder `KEINE_BERECHTIGUNG`; die Oberfläche zeigt ihn als verständlichen Satz.

### 5.2 Kosten

| Größe | Berechnung | Regeln |
| --- | --- | --- |
| Kosten | Summe von `auftrag.betrag` aller Aufträge in jedem Zustand; ohne Betrag zählt ein Bestandsauftrag nicht | GR-REP-010, GR-REP-013 |
| Geplante Gesamtkosten | Kosten plus Betrag des Kandidaten (vorgemerktes oder auszuwählendes Angebot, Direktreparatur) | GR-REP-010 |
| Geschäftsführungsfreigabe erforderlich | nur ohne Vorgangsfreigabe und bei geplanten Gesamtkosten über 1.000.000 Cent | GR-REP-005, GR-REP-006, GR-REP-023 |
| Ausgangswert | Betrag des ersten Auftrags mit bekanntem Betrag | GR-REP-024 |
| Mehrkosten | Kosten abzüglich Ausgangswert | GR-REP-024 |
| Kostenabweichung | `mehrkosten × 100 > ausgangswert × 20`, ganzzahlig in Cent; die 20 steht als Konstante in `src/config` | GR-REP-024 |

Feste Domänentests: die Rechenbeispiele unter „Anwendung der Kostenregeln“, die Grenzwerte 10.000,00 € und 10.000,01 € sowie genau 20 % und 20 % plus 1 Cent.

### 5.3 Freigabe vor einer Beauftragung

```text
ausreichendeFreigabe(vorgang, kandidat):          // kandidat = Angebot oder Direktreparatur
  wenn vorgang.hatVorgangsfreigabe: gedeckt; Verweis auf die Vorgangsfreigabe (GR-REP-023)
  sonst:
    geplant = kosten(vorgang) + kandidat.betrag
    wenn geplant ≤ 10.000,00 €: Verantwortlichenfreigabe entsteht mit Auswahl bzw. Direktreparatur (GR-REP-005, GR-REP-015)
    sonst: Zustimmung z der Geschäftsführung mit z.rahmen ≥ geplant und z.bezug = kandidat (GR-REP-006, GR-REP-012)
```

`hatVorgangsfreigabe` wird abgeleitet: Es gibt eine verbindliche Auswahl oder eine freigegebene Direktreparatur mit Freigabebezug oder einen Bestandsauftrag aus dem Altbestand. Stornierung und Wiederöffnung ändern daran nichts.

### 5.4 Nächste Aktion

Die Tabelle „Nächste Aktion und zuständige Person“ im Statusmodell wird als geordnete Regelliste umgesetzt. Die erste zutreffende Regel bestimmt Aktion und Zuständigkeit. Jede Tabellenzeile erhält einen eigenen Test. Übersicht, Dashboard und Export verwenden dasselbe Ergebnis (GR-REP-019, ANF-REP-022).

### 5.5 Rechte

Der Akteur ist die in der Kopfzeile gewählte Demo-Person mit ihrer Rolle (GR-ORG-003). Die Auswahl wird in einem Cookie gehalten und bei jeder Anfrage serverseitig aufgelöst.

| Zugriffsweg | Verantwortliche | Geschäftsführung |
| --- | --- | --- |
| Übersicht, Filter, Export | nur eigene Vorgänge; Filter wirken innerhalb dieser Menge | alle Vorgänge |
| Detail, Historie, Nachrichten | eigene Vorgänge; fremde liefern „nicht gefunden“ (404) | alle, nur lesend |
| Quellen | Excel-Dateien eigener Importe und eigener Vorgänge, Mails eigener Vorgänge, Klärungsfälle und nicht zugeordnete Mails (TK-02) | alle |
| Klärungsliste | sehen alle; übernehmen nur an Standorten mit eigener Zuständigkeit | sieht alle; überträgt an Verantwortliche des Standorts |
| Postfach | zugeordnete Mails nur für die zuständige Person; nicht zugeordnete Mails für alle, Zuordnung nur zu eigenen Vorgängen | liest alle, ändert nichts |
| Operative Befehle | nur eigene Vorgänge | keine |
| Freigabe entscheiden | nein | ja |
| Excel-Import starten und Zeilen übernehmen | ja; Zeilen fremder Zuständigkeit sieht und übernimmt nur die zuständige Person (TK-09) | nein |

Die Abfrageschicht gibt Vorgänge nur über `sichtbareVorgaenge(akteur)` beziehungsweise `vorgangFuer(akteur, …)` heraus; eine Lesefunktion ohne Akteur wird nicht exportiert. Klärungsfälle und nicht zugeordnete Postfachmails sind die einzigen für alle sichtbaren Objekte.

## 6. Auftragsmail und Versand

```mermaid
sequenceDiagram
    actor V as Verantwortliche Person
    participant B as Befehl Auftragsmail absenden
    participant DB as Datenbank
    participant M as Mail-Port
    V->>B: Absenden ausdrücklich bestätigen
    B->>DB: Prüfen: Freigabe, kein aktiver Auftrag, Entwurf versendbar
    B->>M: senden(Nachricht)
    M-->>B: Erfolg oder Fehler
    alt Erfolg
        B->>DB: Nachricht versandt, Auftrag, T-05 / T-04 / T-09, Historie
    else Fehler
        B->>DB: Versuch mit Fehler, Status unverändert
    end
```

- Zwei Mailarten nutzen denselben Versandweg: **Anfragemail** (Angebote einholen, GR-INT-007) und **Auftragsmail** (Beauftragung, GR-INT-008). Nur die Auftragsmail kann einen Auftrag erzeugen; eine erfolgreich versendete Anfragemail vermerkt den angefragten Anbieter und setzt aus Neu T-03.
- Jede versendete Mail erhält eine Message-ID. Antworten im Postfach verweisen über `In-Reply-To` darauf und werden so ohne Rückfrage zugeordnet.
- „Absenden“ öffnet eine ausdrückliche Bestätigung; erst diese löst den Befehl aus (ANF-INT-009).
- Der Entwurf ist mit der Anbieter-Mailadresse des ausgewählten Angebots beziehungsweise der Direktreparatur als Empfänger vorbelegt.
- Der simulierte Versand ist synchron; Erfolg oder Fehler stehen sofort fest. Es gibt deshalb keinen Zwischenzustand „unklar“ (U-01). Eine produktive Schnittstelle mit asynchroner Rückmeldung würde diesen Zustand wieder brauchen (O-05).
- Genau ein Auftrag je Schritt und höchstens ein aktiver Auftrag je Vorgang sind zusätzlich durch Unique-Indizes abgesichert; die Anfragekennung verhindert doppeltes Absenden.
- Simulation: In der Demo-Leiste wird das Ergebnis des nächsten Versands festgelegt. Versendete Nachrichten sind im Vorgang einsehbar.

## 7. Import

### 7.1 Excel-Vorgangsliste (GR-INT-001, Formatversion 2)

| Stufe | Ergebnis |
| --- | --- |
| Hochladen | Prüfsumme; eine bekannte Datei wird erkannt und nicht erneut übernommen (GR-INT-005). Kopfzeile wird gegen Formatversion 2 geprüft. |
| Vorschau | Je Zeile: Zeilennummer, Standort, Themenbereich, zuständige Person aus der Matrix, Status, Anbieter, Betrag, Prüfhinweise (Pflichtangabe fehlt, Status nicht importierbar, mögliche Dublette, Klärungsfall). Zeilen fremder Zuständigkeit erscheinen nur bei der zuständigen Person (TK-09). |
| Übernehmen | Ausgewählte gültige Zeilen der eigenen Zuständigkeit werden über den Befehl „Importzeile übernehmen“ angelegt, eine Transaktion je Zeile. Abgewählte und fehlerhafte Zeilen bleiben stehen. |
| Klärungsfälle | Zeilen ohne Themenbereich stehen in der Klärungsliste; nach Übernahme oder Übertragung legt die zuständige Person den Themenbereich fest und übernimmt die Zeile. |

Status `Angebot ausgewählt` und unbekannte Werte sind Fehler. Ab Beauftragt entsteht ein Bestandsauftrag ohne Erteilungszeitpunkt und mit Betrag, soweit angegeben; der Vorgang gilt als freigegeben. In Neu, Angebote einholen und Storniert werden Anbieter und Mailadresse als angefragter Anbieter gespeichert. Eine Vorlage liegt unter `demo/demo-vorgaenge.xlsx`.

### 7.2 Postfach (GR-INT-001, GR-INT-002)

- **Abrufen:** Liest neue `.eml`-Dateien aus `demo/postfach/`; bekannte Message-IDs werden übersprungen. Das Original wird gespeichert, HTML nur bereinigt oder als Text angezeigt.
- **Zuordnen:** zuerst über den Mailbezug (`In-Reply-To` auf eine versendete Anfragemail; ergibt Vorgang und Schritt), sonst Vorgangsreferenz `D-…` im Betreff, sonst Absenderadresse gleich der eines angefragten Anbieters oder vorhandenen Angebots genau eines aktiven Vorgangs. Mehrdeutig oder ohne Treffer: nicht zugeordnet.
- **Prüfen und übernehmen:** Vorbelegt werden Anbieter (Absendername), Mailadresse, Eingang (Mailzeitpunkt), Betrag (erster Eurobetrag im Text, als Hinweis markiert) und der aktuelle Schritt. Die Verantwortliche ergänzt den Leistungsumfang, korrigiert und bestätigt; der Befehl „Angebot anlegen“ läuft mit der Mail als Quelle. Aussagen im Text erzeugen keine Entscheidungen (GR-INT-004).
- **Verwerfen:** „Kein Angebot“ mit Grund; die Mail bleibt erhalten.
- **Antwort simulieren (Demo):** In der Demo-Leiste lässt sich zu einer versendeten Anfragemail eine Antwort des Anbieters mit Betrag erzeugen, die im Postfach landet. So ist der Ablauf ohne echte Mails vorführbar.

## 8. Oberfläche

| Seite | Inhalt | Rolle |
| --- | --- | --- |
| Dashboard | Verantwortliche: eigene nächste Aktionen, offene Ergebnisprüfungen, Nachbesserungen, Hinweise auf Klärungsliste und nicht zugeordnete Mails. Geschäftsführung: offene Anfragen, Kostenabweichungen, Einstieg in die Übersicht | beide |
| Vorgänge | Übersicht mit Filtern nach Standort, Themenbereich, verantwortlicher Person und Status; Spalten wie der Export; Export-Schaltfläche | beide |
| Vorgang anlegen | Pflichtangaben; wählbar sind die eigenen Kombinationen | Verantwortliche |
| Vorgangsdetail | Stammdaten; Schritte mit angefragten Anbietern, Angeboten, Auswahl oder Direktreparatur, Auftrag, Terminen und Ergebnis; Freigaben; Kosten (bisher, geplant, Rahmen, Ausgangswert, Mehrkosten); Nachrichten; Quellen; Historie. Nur erlaubte Aktionen erscheinen, darunter „Anfragemail senden“ und „Direktreparatur beauftragen“ als die zwei Wege; keine eigenen Eingabefelder für angefragte Anbieter. | beide |
| Mailentwurf | Anfrage- oder Auftragsmail: Empfänger, Betreff und Inhalt bearbeiten; Versuche; Absenden mit Bestätigung; bei Auftragsmail alternativ extern erteilt dokumentieren | Verantwortliche |
| Freigaben | offene Anfragen mit Angebot oder Direktreparatur, Rahmen und geplanten Gesamtkosten; zustimmen oder begründet ablehnen | Geschäftsführung |
| Kostenabweichungen | Ausgangswert, Mehrkosten und Prozentwert; filterbar nach verantwortlicher Person, auch für abgeschlossene Vorgänge | Geschäftsführung |
| Klärungsliste | Klärungsfälle mit Quelle und Zeilennummer für alle sichtbar; „Zu mir nehmen“ beziehungsweise „Übertragen“ | beide |
| Postfach | „Abrufen“, eigene zugeordnete Mails, nicht zugeordnete Mails mit „Zuordnen“ und „Verwerfen“, Prüfformular | Verantwortliche (Geschäftsführung lesend) |
| Excel-Import | Datei hochladen, Liste der Importe, Vorschau mit Auswahl und Übernahme | Verantwortliche |
| Demo-Leiste | Personenwahl mit Name und Rolle (immer sichtbar), Reset, Versandsimulation, Antwort eines Anbieters simulieren, Demo-Uhr | beide |

Übersicht und Export verwenden dasselbe Lesemodell und dieselben Filterparameter (ANF-INT-008). Nicht bestimmte Werte bleiben leer und erscheinen nie als 0 €.

## 9. Demodaten, Betrieb und Abgrenzung

- **Seed:** sieben Personen (sechs Verantwortliche und Clara Fink), drei Standorte, drei Themenbereiche und die neun Zuständigkeiten aus dem Fachkontext. Vorführvorgänge entstehen über Befehle (Builder), nicht als Roh-Inserts.
- **Demodateien:** `demo/demo-vorgaenge.xlsx` und `demo/postfach/` mit den Mails aus den Szenarien (`demo-mail-101`, `-103`, `-104`, `-110` und Angebotsmails für den Geschäftsfall).
- **Referenzen:** Neue Vorgänge erhalten `D-<STANDORT>-<laufende Nummer>`.
- **Kennzeichnung:** dauerhaftes Banner „Demodaten, Rollensimulation ohne Anmeldung“. Der Demo-Reset stellt den Seed-Zustand wieder her.
- **Betrieb:** lokal mit PostgreSQL (nativ oder Docker Compose) und `npm run dev`. Für den Demo-Link eignet sich ein Container- oder Serverless-Host mit verwaltetem PostgreSQL, nur hinter einem vorgeschalteten Zugangsschutz.
- **Sicherheit:** Exportzellen werden als Text geschrieben, damit Eingaben wie `=…` nicht als Formel ausgeführt werden. Mail-HTML wird nur bereinigt oder als Text angezeigt. Uploads haben Grenzen für Dateigröße und Zeilenzahl. Quellen liegen in der Datenbank.
- **Repository:** öffentlich, ohne Zugangsdaten; `.env*` und `var/` stehen in `.gitignore`.
- **Technisch nicht im Umfang:** echte Anmeldung, Mandantenfähigkeit, produktiver Mailanbieter und Mailschnittstelle (O-05), Benachrichtigungen, Stammdatenpflege, Rechnungen und Zahlungen, KI-Extraktion, Datensicherung, sowie alles, was U-01 ausschließt.

## 10. Teststrategie

| Ebene | Inhalt | Werkzeug |
| --- | --- | --- |
| Domänentests | alle 49 Statuspaare, Wächter, Kostenbeispiele, Grenzwerte (10.000,00 € und 10.000,01 €; genau 20 % und 20 % plus 1 Cent), Vorgangsfreigabe, Obergrenzen der Wiederöffnung, nächste Aktion je Tabellenzeile | Vitest |
| Szenariotests | ein Test je SZ-*, eigene PostgreSQL-Datenbank je Szenario aus einer migrierten Vorlage mit Stammdaten, feste Uhr (02.11.2026, 08:00 Wien); Ausgangsdaten über Builder mit denselben Befehlen; Aufzeichnung der durchlaufenen Übergänge | Vitest |
| Rechte-Negativtests | jeder Befehl als Clara und als fremde verantwortliche Person; jede Abfrage als fremde Person; Klärungsfälle und Postfach mit ihren Sonderrechten | Vitest |
| Datenbank-Invarianten | CHECK-Bedingungen, Unique-Indizes und Trigger direkt gegen PostgreSQL | Vitest |
| Ende-zu-Ende | ab P1 je Phase die wichtigsten Pfade in der Oberfläche; zum Schluss Geschäftsfall `D-NORD-01`, Excel-Import, Postfach und Export | Playwright |
| Rückverfolgbarkeit | Skript liest `SZ-*` mit Anforderungslisten, `T-*` und Phasenzuordnung aus `docs/`. Fehler: Anforderung ohne Szenario, Szenario ohne genau eine Phase, Szenario einer abgeschlossenen Phase ohne Test, nach P8 jeder Übergang ohne Szenariotest | CI |

## 11. Phasenplan

| Phase | Inhalt | Danach vollständig grün | Aufwand in Personentagen |
| --- | --- | --- | --- |
| P0 Fundament *(fertig)* | Projekt, PostgreSQL, CI, Grundschema, Seed, Personenwahl, Uhr, Unit of Work mit Historie, Sichtbarkeitsfunktion, Szenario-Harness, Prüfskript | Domänen- und Invariantentests der Grundlagen | — |
| P1 Vorgänge und Angebote *(fertig, an U-01 und U-02 angepasst)* | Anlage mit Zuständigkeit (T-01), Angebot manuell anlegen (T-03 mit dem ersten Angebot), Bewertung und Ablehnung, Liste und Detailseite | SZ-REP-001 | 0,5 |
| P2 Kosten, Auswahl, Freigaben | Kostenberechnung, Vorgangsfreigabe, Anfrage mit Vormerkung und Rückzug, Entscheidung, feste Auswahl mit Sperre (T-18), automatischer Mailentwurf, nächste Aktion | SZ-REP-002, -003, -006, -007, -023 | 5–6 |
| P3 Mails, Beauftragung und Direktreparatur | Versand mit Simulation (Erfolg, Fehler) für Anfrage- und Auftragsmails, T-03 durch Anfragemail, externe Erteilung, Direktreparatur mit Freigabe (T-04, T-05), Termine, verspätete Angebote | SZ-ORG-001, SZ-REP-004, -005, -008, -012, -015, -016, SZ-INT-004, -009, -010 | 4–5 |
| P4 Ausführung und Nachbesserung | Durchführung (T-06), Ergebnis und Abschluss (T-07), Rückkehr (T-08), Folge-Direktreparatur (T-09), höchstens ein aktiver Auftrag, Kostenabweichung | SZ-REP-009, -010, -011, -013, -019, -021, -022 | 3–4 |
| P5 Stornierung und Wiederöffnung | T-10 bis T-17, T-20, T-21 mit Beendigungsnachweis und Obergrenze | SZ-REP-014, -024, -025 | 2–3 |
| P6 Dashboards und Export | Dashboards beider Rollen, Filter, offene Anfragen, Kostenabweichungsliste, Excel-Export aus demselben Lesemodell | SZ-DASH-001, -002, -004, SZ-INT-005 | 3–4 |
| P7 Excel-Import und Postfach | Vorgangsliste mit Vorschau, Altbestand mit Status, Klärungsfälle, Postfach mit Zuordnung über Mailbezug, Referenz und Anbieteradresse, Antwort simulieren, Übernahme, Wiederholungen und Dubletten, Quellenbezug in der Historie | SZ-ORG-002, -003, -004, SZ-DASH-003, SZ-INT-001, -002, -003, -006, -007, -011, -012, SZ-HIST-001 | 5–6 |
| P8 Abnahme | Gesamtlauf aller Szenarien, Playwright-Pfade, Vorführdrehbuch für den Geschäftsfall, Dokumentation nachziehen | alle 42 Szenarien | 2–3 |

**Meilensteine**

- **M1 nach P4:** Der Geschäftsfall `D-NORD-01` ist in der Oberfläche durchgängig vorführbar, mit manuell angelegten Angeboten.
- **M2 nach P6:** Die Steuerung ist komplett: Stornierung, Wiederöffnung, Dashboards, Kostenabweichungen und Export.
- **M3 nach P8:** Excel-Import und Postfach sind fertig, alle 42 Szenarien grün, Abnahmevorführung.

Die Reihenfolge folgt den Abhängigkeiten der Szenarien: Ausgangsdaten entstehen über Befehle. SZ-ORG-002 steht in P7, weil seine Ausgangslage eine zugeordnete Postfachmail enthält.

### Aufwand bei KI-gestützter Umsetzung

Die Personentage oben gelten für eine klassische Umsetzung. Schreibt eine KI wie Claude Code Code und Tests, bleiben für die steuernde Person vor allem Klären, Prüfen und Entscheiden. Grobe Schätzung des eigenen Restaufwands ab jetzt:

| Phase | Eigene Tätigkeit | Eigene Stunden |
| --- | --- | --- |
| P1-Nacharbeit, P2 | Auswahl, Freigabeanfragen, Vorgangsfreigabe und Grenzfälle durchspielen | 4–6 |
| P3 | Mailentwurf, Versand mit Erfolg und Fehler, Direktreparatur und externe Erteilung prüfen | 3–4 |
| P4 | Geschäftsfall `D-NORD-01` durchspielen | 2–3 |
| P5 | Stornierung und Wiederöffnung prüfen | 1–2 |
| P6 | Dashboards beider Rollen und den Export bewerten | 2–3 |
| P7 | Excel-Liste und Postfach mit eigenen Beispieldaten testen | 3–5 |
| P8 | Abnahme, Feinschliff der Oberfläche, Vorführdrehbuch | 4–6 |
| Demo-Link | Hosting einrichten, Zugangsschutz und automatischen Demo-Reset festlegen | 2–4 |
| **Summe** | | **21–33** |

Mit etwa 20 % Puffer ergeben sich **25–40 Stunden** eigener Aufwand. Bei 10 Stunden pro Woche sind das etwa 3–4 Wochen.

## 12. Festlegungen und Entscheidungsstand

### Technische Festlegungen

| ID | Frage | Festlegung | Betrifft |
| --- | --- | --- | --- |
| TK-01 | Woher kommt der vorbelegte Empfänger der Auftragsmail? | **Entscheidung des Auftraggebers (29.11.2026, angepasst mit U-01).** Jedes Angebot und jede Direktreparatur speichert die Mailadresse des Anbieters als Pflichtangabe: aus dem Postfach die Absenderadresse, sonst manuell. | P1, P3 |
| TK-02 | Darf eine verantwortliche Person eine Originalquelle vollständig sehen, wenn sie auch Zeilen fremder Zuständigkeit enthält? | **Entscheidung des Auftraggebers (29.11.2026).** Ja. Beschränkt sind nur Vorgänge im System, nicht die Daten von außen (GR-ORG-001). | P7 |
| TK-03 | Wer sieht Vorgänge mit offener Zuständigkeit? | **Entscheidung des Auftraggebers (29.11.2026).** Klärungsfälle sind kein Vorgang und für alle sichtbar; Übernahme durch eine Verantwortliche des Standorts oder Übertragung durch die Geschäftsführung (GR-ORG-005). Die Geschäftsführung startet keine Importe. | P7 |
| TK-04 | Wie wird eine außerhalb der Anwendung erfolgte Beauftragung erfasst? | **Festlegung im Plan, mit U-01 vereinfacht.** Nur mit ausreichender Freigabe, mit tatsächlichem Zeitpunkt und Nachweis; ohne Freigabe wird sie abgelehnt (GR-REP-014). Eine historische Prüfung gibt es nicht mehr. | P3 |
| TK-05 | In welchem Schritt entsteht bei Wiederöffnung nach Beauftragt (T-16) der neu nachgewiesene Auftrag? | **Festlegung im Plan.** In einem neuen Reparaturschritt, angelegt in derselben Aktion; der frühere Auftrag bleibt beendet. | P5 |
| TK-06 | Darf ein Vorgang mehrere offene Freigabeanfragen gleichzeitig haben? | **Festlegung im Plan**, mit U-01 in GR-REP-008 übernommen: höchstens eine. | P2 |
| TK-07 | Wird die Beendigung eines aktiven Auftrags eigenständig oder zusammen mit der Stornierung dokumentiert? | **Festlegung im Plan**, mit U-01 in GR-REP-018 übernommen: zusammen im Stornierungsdialog; ohne Beendigungsnachweis wird die Stornierung abgelehnt. | P5 |
| TK-08 | In welchen Status kann eine Direktreparatur beauftragt werden? | **Festlegung im Plan (U-01).** In Neu und nach negativem Ergebnis in Ergebnis prüfen (neuer Schritt), wie in GR-REP-015. In Angebote einholen nicht: Dort ist der Weg „Angebote einholen“ gewählt. | P3, P4 |
| TK-09 | Wer sieht und übernimmt Importzeilen, die eindeutig einer anderen Person zugeordnet sind? | **Festlegung im Plan**, in GR-ORG-002 übernommen: nur die zuständige Person; die importierende Person sieht die Originaldatei. | P7 |
| TK-10 | Kann ein abgelehntes Angebot neu bewertet werden? | **Festlegung im Plan**, in GR-REP-003 übernommen: Nein. Ein Eingangszeitpunkt in der Zukunft wird abgelehnt. | P1 |
| TK-11 | Wie verläuft eine Direktreparatur, die eine Geschäftsführungsfreigabe braucht? | **Festlegung im Plan (U-01).** Die Direktreparatur wird mit Zustand „Freigabe angefragt“ angelegt und ist Bezug der Anfrage. Nach Zustimmung ist sie freigegeben, gesperrt und erhält einen Auftragsmailentwurf; alternativ wird die externe Erteilung dokumentiert. Nach Ablehnung ist sie „nicht freigegeben“, und eine neue mit anderem Umfang kann geplant werden. | P3 |

### Stand der Fachentscheidungen

| ID | Stand |
| --- | --- |
| O-01 | **Entschieden (29.11.2026).** Vorgangsfreigabe und Kostenabweichungsliste; Abschnitte 5.2 und 5.3. |
| O-02 | Geklärt (GR-ORG-001). |
| O-03 | **Entschieden (29.11.2026).** Abgeschlossen ist endgültig. |
| O-04 | **Entschieden (29.11.2026).** Rückzug einer Anfrage und Rückstellung von Importzeilen sind fest eingebaut. |
| O-05 | **Für den Prototyp entschieden.** Versand und Postfach simuliert; offen bleibt der produktive Anbieter beziehungsweise die Schnittstelle. |
| U-01 | **Entschieden (08.12.2026).** Reduzierter Umfang; Einzelheiten im Fachkontext. |
| U-02 | **Entschieden (08.12.2026).** Angebotsanfrage per Mail aus der Plattform, Zuordnung der Antworten über den Mailbezug; keine eigene Eingabe angefragter Anbieter. Leitlinie: Struktur und Dokumentation statt zusätzliches Werkzeug. |

## 13. Risiken

| Risiko | Gegenmaßnahme |
| --- | --- |
| Kosten- und Freigabelogik ist an Randfällen falsch | Reiner Domänenkern in P2; Tabellen- und Grenzwerttests |
| Mehrkosten ohne vorherige Freigabe (O-01) | Kostenabweichungsliste ab 20 %; Schwelle und Freigabegrenze sind Konstanten in `src/config` |
| Rechtelücke über Nebenwege wie Export, Quellen, Postfach oder Fehlermeldungen | Eine Sichtbarkeitsfunktion für alle Abfragen, Negativtests je Zugriffsweg, 404 statt 403 |
| Historie unvollständig durch direkte Schreibzugriffe | Nur die Unit of Work schreibt; Architekturtest; Trigger machen die Historie unveränderlich |
| Angebotsmails lassen sich schlecht zuordnen | Zuordnung über Referenz und Anbieteradresse; sonst manuelle Zuordnung durch die Verantwortliche |
| Doppelte Beauftragung durch doppeltes Absenden | Anfragekennung, Sperre, eindeutiger Auftrag je Schritt in der Datenbank |
| Eine spätere Mailschnittstelle liefert asynchrone oder unklare Ergebnisse | Adapter; ein Zustand „unklar“ wäre dann wieder einzuführen (O-05) |

## 14. Definition of Done

Eine Phase gilt als fertig, wenn

- alle ihr zugeordneten Szenarien und Domänentests grün sind,
- jeder neue Befehl Negativtests als Clara und als fremde verantwortliche Person hat,
- jeder Szenariotest die erwarteten Historieneinträge prüft: Person, Rolle, Objekt, Feld, alter und neuer Wert, Quelle und gegebenenfalls Fachzeit,
- der Rückverfolgbarkeitscheck keine neuen Lücken meldet,
- die Funktion in der Oberfläche bedienbar ist und ein Playwright-Pfad sie abdeckt,
- Abweichungen von Spezifikation oder Festlegungen in den Dokumenten nachgezogen sind.

## 15. Nächste Schritte

1. ~~P0 umsetzen~~ – abgeschlossen am 08.12.2026.
2. ~~P1 umsetzen~~ – abgeschlossen am 08.12.2026.
3. Spezifikation auf U-01 umgestellt am 08.12.2026.
4. ~~P1-Nacharbeit~~ – abgeschlossen am 08.12.2026: Statusnamen Neu und Angebote einholen (Migration benennt bestehende Vorgänge um), Eingangsweg entfernt, Herkunft am Angebot, Eingang als fachlicher Zeitpunkt in der Historie, Modul für unsichere Zeitpunkte entfernt; Browsertest läuft gegen einen Produktions-Build. Mit U-02 entfällt die Eingabe angefragter Anbieter; die Anfragemail folgt in P3.
5. P2 umsetzen, danach Phase für Phase fortfahren.
6. Zeigt sich beim Umsetzen eine Lücke, wird sie entschieden und in Spezifikation und Plan nachgetragen, bevor weitergebaut wird.
