# Technischer Umsetzungsplan

**Stand:** 08.12.2026 · **Status:** in Umsetzung, P0 und P1 abgeschlossen; alle Entscheidungen für den Prototyp getroffen · **Grundlage:** fachliche Spezifikation in diesem Repository

Dieser Plan übersetzt die fachliche Spezifikation in Architektur, Datenhaltung, Umsetzungsreihenfolge und Teststrategie. Er wiederholt keine Regeln, sondern verweist auf ihre IDs (`GR-*`, `ANF-*`, `SZ-*`, `T-*`, `O-*`). Neu hinzu kommen technische Entscheidungen (`TE-*`) und technische Festlegungen (`TK-*`). Fachlich maßgeblich bleiben die [Geschäftsregeln](geschaeftsregeln.md): Bei Widersprüchen gilt die Spezifikation, und dieser Plan wird angepasst.

## 1. Kurzfassung

- **Stack:** Web-Anwendung in TypeScript mit Next.js und PostgreSQL. Der fachliche Kern ist eine reine Bibliothek ohne Datenbank- oder Framework-Abhängigkeit und dadurch vollständig automatisiert testbar.
- **Ein Weg für Änderungen:** Jede fachliche Änderung läuft über einen Befehl: Rechte prüfen, Regeln prüfen, Änderung und Historie in einer Transaktion schreiben. Importe verwenden dieselben Befehle wie die Oberfläche.
- **Status nur über Übergänge:** Der Status ändert sich ausschließlich über T-02 bis T-21. Eine allgemeine Funktion „Status setzen“ gibt es nicht.
- **Mail hinter Adaptern:** Versand und Abruf werden im Prototyp simuliert (O-05). Erfolg, Fehler und unklares Ergebnis sind trotzdem vollständig abbildbar; ein produktiver Anbieter ersetzt später nur den Adapter.
- **Abnahme als Code:** Jedes der 45 Abnahmeszenarien wird ein automatisierter Test mit derselben ID. Ein CI-Check meldet Szenarien, Anforderungen und Übergänge ohne Test.
- **Vorgehen:** Neun Phasen P0 bis P8. Der Geschäftsfall `D-NORD-01` ist nach P4 durchgängig vorführbar. Größenordnung: 42 bis 55 Personentage, also etwa 8 bis 11 Wochen für eine erfahrene Person. Bei KI-gestützter Umsetzung liegt der eigene Aufwand der steuernden Person bei etwa 40 bis 65 Stunden (Abschnitt 11).

## 2. Technische Entscheidungen

| ID | Entscheidung | Begründung | Verworfen |
| --- | --- | --- | --- |
| TE-01 | TypeScript durchgängig, Node.js in der aktuellen LTS-Version | Ein Typsystem für Kern, Server und Oberfläche. Status, Ergebnisse und Ablehnungsgründe werden geschlossene Union-Typen; ungültige Werte fallen beim Kompilieren auf. | Python mit Django ist gleich geeignet, falls das Team Python bevorzugt. Architektur und Phasen dieses Plans gelten dann unverändert. |
| TE-02 | Next.js (App Router), serverseitig gerenderte Seiten, Formulare über Server Actions | Die Anwendung besteht überwiegend aus Formularen, Tabellen und Detailseiten. Rechte werden ausschließlich serverseitig geprüft. | Getrennte Single-Page-App mit REST-API: doppelte Validierung, mehr Aufwand ohne Nutzen für den Prototyp |
| TE-03 | PostgreSQL mit Drizzle ORM (node-postgres) und versionierten Migrationen; lokal über Docker Compose oder ein natives PostgreSQL (z. B. Homebrew) mit denselben Zugangsdaten. *Entschieden am 29.11.2026; lokale Variante ohne Docker am 08.12.2026 ergänzt.* | Dieselbe Datenbank in Entwicklung, Test und Demo-Hosting; mit einem verwalteten PostgreSQL-Dienst ist auch Serverless-Hosting möglich. Partielle Unique-Indizes, CHECK-Bedingungen, Trigger und Zeilensperren sichern Invarianten und gleichzeitige Zugriffe zusätzlich ab. | SQLite: einfacher Start, aber kein dauerhafter Speicher auf Serverless-Hosts und schwächer bei gleichzeitigen Schreibzugriffen |
| TE-04 | Zustandstabellen mit unveränderlicher Historie, kein Event Sourcing | Abfragen für Übersicht und Export bleiben einfach. Die Vollständigkeit der Historie erzwingt die Unit of Work (Abschnitt 3). | Event Sourcing: hohe Einstiegskomplexität, zusätzliche Projektionen nötig |
| TE-05 | Beträge als ganze Cent, Freigabegrenze als `> 1.000.000 Cent` | Keine Rundungsfehler an der Grenze von genau 10.000 € (SZ-REP-004) | Gleitkommazahlen |
| TE-06 | Zeitpunkte in UTC speichern, in Europe/Vienna anzeigen. Fachliche Zeitpunkte als „unsicherer Zeitpunkt“: exakt, Zeitraum oder unbekannt, jeweils mit Kenntnisstand | Erfassungs- und Fachzeit getrennt (GR-HIST-001); Unsicherheit wird ausdrücklich gespeichert, nicht erfunden (GR-REP-021) | Ein einzelnes Datumsfeld je Ereignis |
| TE-07 | Uhr als austauschbarer Port; im Demomodus einstellbare Demo-Uhr | Szenarien mit festen Zeitpunkten im November 2026 sind reproduzierbar. | Systemzeit direkt im Code |
| TE-08 | Excel lesen und schreiben mit ExcelJS | Eine Bibliothek für Import und Export, Zeilen- und Zellbezug für Fundstellen | — |
| TE-09 | Ports `MailVersand` und `MailEingang`. Demo-Umsetzungen: simulierter Versand mit wählbarem Ergebnis und ein Eingangsordner mit `.eml`-Dateien | Für den Prototyp ist der Mailversand simuliert (O-05 für den Prototyp entschieden); die fachlichen Versandergebnisse sind festgelegt und damit testbar. Für einen produktiven Betrieb später zum Beispiel SMTP über nodemailer oder eine Anbieter-API, Abruf per IMAP. | Direkte Anbindung eines Anbieters im Prototyp |
| TE-10 | Importinterpretation regelbasiert: Referenzen, Spalten, Schlüsselwortlisten. Keine KI-Extraktion im Prototyp | Vorschläge müssen nachvollziehbar sein und dürfen keine Werte erfinden (GR-INT-001, GR-INT-002). | KI-gestützte Extraktion, später als zusätzlicher Vorschlagsgeber denkbar |
| TE-11 | Vitest für Kern, Befehle und Szenarien; Playwright für wenige End-to-End-Pfade; CI über GitHub Actions mit PostgreSQL-Dienstcontainer | Das Repository liegt auf GitHub; alle Szenarien laufen bei jedem Push. | — |

## 3. Architektur

```mermaid
flowchart LR
    UI["Oberfläche<br/>Seiten, Formulare, Personenwahl"]
    IMP["Import-Pipeline<br/>Excel, Mail"]
    CMD["Befehle<br/>eine fachliche Aktion je Befehl"]
    QRY["Abfragen<br/>Übersicht, Detail, Export"]
    DOM["Domänenkern<br/>Status, Kosten, Freigabe, Rechte"]
    UOW["Unit of Work<br/>Transaktion und Historie"]
    DB[("PostgreSQL")]
    PORTS["Ports<br/>Mailversand, Maileingang, Uhr"]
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
| Domänenkern `src/domain` | Typen, Statusmaschine, Kostenberechnung, Freigabedeckung, historische Freigabeprüfung, Rechte, nächste Aktion. Reine Funktionen ohne Datenbank, Netz oder Framework. Jede Entscheidung liefert entweder Änderungen oder einen Ablehnungsgrund. |
| Anwendung `src/application` | Ein Befehl je fachlicher Aktion: Akteur bestimmen, Vorgang mit Version laden, Rechte prüfen, Domänenentscheidung einholen, über die Unit of Work schreiben. Abfragen liefern Lesemodelle für Übersicht, Detail und Export, immer über die Sichtbarkeitsfunktion. |
| Infrastruktur `src/infrastructure` | Drizzle-Schema und Repositories, Excel-Leser und -Schreiber, Mail-Adapter, Uhr, Belegablage |
| Oberfläche `src/app` | Seiten und Formulare. Ruft ausschließlich Befehle und Abfragen auf, nie die Datenbank direkt. |

**Grundsätze**

1. **Ein Weg für Änderungen.** Der Import ruft dieselben Befehle wie die Oberfläche, nur mit einer Meldung als Quelle statt „manuelle Aktion“. Damit gelten dieselben Regeln und Rechte (GR-REP-001, GR-INT-002).
2. **Keine Änderung ohne Historie.** Die Unit of Work sammelt alle Änderungen eines Befehls, erzeugt daraus feldgenaue Historieneinträge mit einer gemeinsamen Aktion und schreibt alles in einer Transaktion. Schreibmethoden der Repositories gibt es nur innerhalb einer Unit of Work.
3. **Abgeleitet statt gespeichert.** Kosten, nächste Aktion, Verspätung von Angeboten, letzte Änderung, zulässige Wiederöffnungsziele und Ausnahmeliste werden berechnet (Datenmodell, „abgeleitet“).
4. **Rechte doppelt serverseitig.** Jede Abfrage filtert über die Sichtbarkeitsfunktion, jeder Befehl prüft das Bearbeitungsrecht. Die Oberfläche blendet unerlaubte Aktionen nur zusätzlich aus.
5. **Sperren gegen Doppelaktionen.** Jeder Befehl trägt die erwartete Vorgangsversion und sperrt die Vorgangszeile für die Dauer seiner Transaktion (`SELECT … FOR UPDATE`). Eine Anfragekennung je Formularabsendung sorgt dafür, dass ein erneut gesendetes Formular die bisherige Antwort erhält, statt die Aktion ein zweites Mal auszuführen. Doppelklicks oder zwei offene Tabs erzeugen so keine doppelte Auswahl, keinen zweiten Entwurf und keinen zweiten Auftrag.

Die Schichtgrenzen prüft ein Architekturtest (dependency-cruiser) in der CI.

```text
src/
  domain/          Typen, Statusmaschine, Kosten, Freigabe, Rechte, nächste Aktion (ohne I/O)
  application/     Befehle, Abfragen, Unit of Work, Historie
  infrastructure/  Drizzle-Schema, Repositories, Excel, Mail-Adapter, Uhr, Belegablage
  app/             Next.js-Seiten und Formulare
  config/          Konstanten wie Freigabegrenze (10.000 €) und Abweichungsschwelle (20 %)
  infrastructure/demo/  Stammdaten (Personen, Standorte, Themenbereiche, Matrix) und Seed
drizzle/           versionierte SQL-Migrationen, Trigger als eigene SQL-Migrationen
demo/              demo-meldungen.xlsx, mailbox/*.eml
tests/
  domain/          Regel- und Tabellentests
  invarianten/     Datenbank-Invarianten direkt gegen PostgreSQL
  application/     Unit of Work, Sichtbarkeit, Uhr
  szenarien/       SZ-*.test.ts, ein Test je Abnahmeszenario
  hilfen/          Testdatenbanken, Testwelt, Szenario-Harness
  e2e/             Playwright
scripts/           Migration, Seed, Demo-Reset, Rückverfolgbarkeitsprüfung
projektstand.json  zuletzt abgeschlossene Phase für die Rückverfolgbarkeitsprüfung
```

## 4. Datenhaltung

Das [fachliche Datenmodell](datenmodell.md) wird nahezu eins zu eins als Tabellen umgesetzt. Jede Phase legt die Tabellen an, die sie braucht, mit einer eigenen Migration; P0 enthält Organisation, `vorgang`, `referenz_zaehler`, `aktion`, `historieneintrag`, `anfrage` (Anfragekennungen) und `demo_einstellung` (Demo-Uhr). Die Datenbank sichert die wichtigsten Invarianten zusätzlich zur Anwendung ab, damit auch ein Programmierfehler keinen ungültigen Zustand speichern kann.

| Tabelle | Wesentliche Felder | Absicherung in der Datenbank | Regeln |
| --- | --- | --- | --- |
| `person`, `standort`, `themenbereich`, `zustaendigkeit` | Seed-Daten, Rolle fest an der Person | Primärschlüssel (Standort, Themenbereich) in `zustaendigkeit` | GR-ORG-002, GR-ORG-003 |
| `vorgang` | Referenz, Standort, Themenbereich, verantwortliche Person, Beschreibung, Status, Ausgangsstatus der aktuellen Stornierung, Version | CHECK auf die sieben Statuswerte; es gibt keinen Wert „Neu“ | GR-REP-016, GR-REP-018 |
| `reparaturschritt` | Vorgang, Nummer, Leistungsbeschreibung, vorheriger Schritt, Ergebnis mit Grund, Person, Rolle und Zeit, feste Auswahl mit Angebot, Zeit, Person, Rolle und deckender Freigabe | UNIQUE(Vorgang, Nummer); Trigger: Auswahl nur einmal setzbar | GR-REP-002, GR-REP-007, GR-REP-017 |
| `angebot` | Schritt, Anbieter, Anbieter-E-Mail (Pflicht, TK-01), Leistungsumfang, Betrag, Eingangsweg, fachlicher Eingang, Erfassungszeit, Bewertung, Ablehnungsgrund | CHECK: Ablehnung nur bei „Ungeeignet“ und mit Grund | GR-REP-003, GR-REP-009 |
| `auftrag` | Schritt, Vorgang, Leistungsumfang (Text), Angebot (optional), tatsächliche Erteilung, Erteilungsart (Mail oder extern), Nachweis, Freigabe, Zustand (aktiv, durchgeführt, beendet) mit Zeit und Nachweis | UNIQUE(Schritt); partieller UNIQUE(Vorgang) für Zustand „aktiv“ | GR-REP-002, GR-REP-014 |
| `direktreparatur` | Schritt, Durchführung und Veranlassung als unsichere Zeitpunkte, Veranlasser, damaliger Freigabebezug, Kenntnisstand | UNIQUE(Schritt); Trigger: kein Auftrag im selben Schritt | GR-REP-015 |
| `kostenbeitrag`, `kostenbeitrag_wert` | Träger (Auftrag oder Direktreparatur), Art (Ursprung oder Zusatz), Leistungsbezug (Text), Herkunfts-Fingerprint. Wertzeilen mit Betrag, fachlicher Wirkung ab, Erfassungszeit, Korrekturbezug | CHECK: genau ein Träger; UNIQUE(Vorgang, Herkunfts-Fingerprint) gegen doppelten Import | GR-REP-010, GR-REP-011, GR-INT-005 |
| `termin` | Auftrag, Beginn, Hinweis, aktuell gültig | partieller UNIQUE(Auftrag) für den aktuellen Termin | GR-REP-020 |
| `freigabeanfrage` | Vorgang, Schritt und vorgemerktes Angebot (optional), angefragter Rahmen, Leistungsumfang (Text), auslösende Person, Rolle und Zeit, Zustand (offen, entschieden, zurückgezogen) | partieller UNIQUE(Vorgang) für Zustand „offen“ (TK-06) | GR-REP-006, GR-REP-008, GR-REP-019 |
| `freigabeentscheidung` | Vorgang, Anfrage (optional), Art (Geschäftsführung oder Verantwortliche), entscheidende Person mit damaliger Rolle, tatsächlicher Entscheidungszeitpunkt, Erfassung durch Person und Zeit, Entscheidung, betrachteter Betrag, Rahmen, Leistungsumfang (Text), Begründung, Quelle | CHECK: Zustimmung nur mit Rahmen; Ablehnung nur mit Begründung und ohne Rahmen | GR-REP-012, GR-INT-004 |
| `nachricht`, `versandversuch` | Vorgang, Schritt und Angebot der auslösenden Auswahl, Typ (Auftragsmail oder sonstige), Empfänger, Betreff, Inhalt, Zustand. Versuch: bestätigt durch Person und Zeit, Idempotenzschlüssel, Ergebnis, Nachweis, Klärung | partieller UNIQUE(Schritt) für Typ „Auftragsmail“ | GR-INT-007, GR-INT-008 |
| `importlauf`, `quelle`, `meldung`, `aenderungsvorschlag` | Kanal; Original als `bytea` mit SHA-256; Fundstelle (Blatt, Zeile und Spalte bzw. Message-ID, Absatz und Anhang); fachlicher Fingerprint; Vorschlag mit Ziel oder Kandidaten, Feld, altem, neuem und korrigiertem Wert, Hinweisen, Auswahl, Zustand und Bündel; bei Neuanlagen Standort, Themenbereich (bei Klärungsfall leer) und Zuweisung (Person, Art Übernahme oder Übertragung, Rolle, Zeit) | UNIQUE(Hash der Quelle); UNIQUE(Quelle, Fundstelle) | GR-INT-001 bis GR-INT-005, GR-ORG-005 |
| `aktion`, `historieneintrag`, `historie_beleg` | Aktion: Typ, Person, damalige Rolle, Erfassungszeit, manuell oder Meldungen. Eintrag: Objekt, Vorgang, Feld, alter und neuer Wert, Ereignisart, Übergangs-ID, fachliche Zeit, Korrekturbezug | Trigger verbieten UPDATE und DELETE | GR-HIST-001 bis GR-HIST-003 |

**Ergänzungen**

- Auftrags- und Direktreparaturbeträge werden nicht gespeichert, sondern aus den Kostenbeiträgen summiert. So können Betrag und Beiträge nicht auseinanderlaufen (Konsistenzregel „Kosten“).
- Wertänderungen eines Kostenbeitrags entstehen als neue Zeile mit fachlichem Wirkungszeitpunkt. Dieselbe Struktur liefert den aktuellen Stand und den Stand zu einem früheren Veranlassungszeitpunkt (GR-REP-011, GR-REP-021).
- Die Rolle wird an jeder Aktion und Entscheidung als damaliger Wert gespeichert, nicht nur an der Person (GR-ORG-003).
- Belege, die bei manueller Erfassung hochgeladen werden, speichert die Anwendung als Quelle der Art „manueller Beleg“. Die Handlung selbst bleibt eine manuelle Aktion.
- Statuswechsel tragen ihre Übergangs-ID in der Historie. Tests und Detailansicht können dadurch „über T-18“ nachweisen.
- Mit der Anlage eines Vorgangs entsteht Schritt 1; seine Leistungsbeschreibung ist zunächst die Vorgangsbeschreibung. Der aktuelle Schritt ist der mit der höchsten Nummer.
- Angebote tragen eine Referenz je Vorgang. Ohne Eingabe vergibt die Anwendung `A-1`, `A-2` usw.; eine vergebene Referenz wird abgelehnt. Ein zusammengesetzter Fremdschlüssel (Schritt, Vorgang) stellt sicher, dass ein Angebot nur einem Schritt desselben Vorgangs gehört.
- „Angebote anfordern“ ist ein Historienereignis am Schritt ohne eigenes Objekt; die Anfrage selbst geschieht außerhalb der Plattform (GR-REP-009). Belege zu Angeboten werden mit den Quellen in P7 angehängt.
- Aktionen tragen eine fortlaufende Laufnummer. Eine Aktion entsteht erst mit ihrem ersten Historieneintrag, also nach den Sperren des Befehls; so entspricht die Reihenfolge der Historie auch bei gleicher Erfassungszeit der tatsächlichen Reihenfolge.
- Die Vorgangsfreigabe wird nicht gespeichert, sondern aus der frühesten verbindlichen Auswahl beziehungsweise direkten Beauftragung mit Freigabebezug abgeleitet (Sicht `vorgang_freigabe`). Ausgangswert, Mehrkosten und Kostenabweichung ebenfalls (Sicht `kostenabweichung`). Es gibt keine Leistungsumfang-Tabelle: Der Umfang ist ein Textfeld (O-01).

## 5. Fachlicher Kern

### 5.1 Statusmaschine

Die Übergangstabelle aus dem [Statusmodell](statusmodell.md) steht als Daten im Code; jeder Eintrag hat genau einen Ausgangs- und einen Zielstatus. Eine Wächterfunktion je Übergang prüft die Voraussetzungen. Ein Domänentest prüft alle 49 Statuspaare: Genau die 20 vorgesehenen sind erlaubt.

```ts
export const UEBERGAENGE = {
  'T-02': ['OFFEN', 'ERGEBNIS_PRUEFEN'],
  'T-03': ['OFFEN', 'ANGEBOTE_OFFEN'],
  'T-04': ['OFFEN', 'BEAUFTRAGT'],
  'T-05': ['ANGEBOT_AUSGEWAEHLT', 'BEAUFTRAGT'],
  // … T-06 bis T-21 genau wie im Statusmodell
} as const satisfies Record<UebergangId, readonly [Status, Status]>;

export type Entscheidung =
  | { ok: true; aenderungen: Aenderung[]; uebergang?: UebergangId }
  | { ok: false; grund: Ablehnungsgrund };
```

Befehle und ihre Statuswirkung:

| Befehl | Statuswirkung | Wichtigste Prüfungen | Regeln |
| --- | --- | --- | --- |
| Vorgang anlegen, optional mit bereits durchgeführter Direktreparatur | Anlage in Offen (T-01); mit Direktreparatur in derselben Aktion T-02 | Pflichtangaben; eindeutige Zuständigkeit ist die handelnde Person | GR-REP-001, GR-ORG-002, GR-REP-015 |
| Klärungsfall zu sich nehmen | keine | Verantwortliche mit Zuständigkeit an diesem Standort; Zuständigkeit noch offen; setzt die Zuständigkeit ohne Matrix | GR-ORG-005 |
| Klärungsfall übertragen *(nur Geschäftsführung)* | keine | Zuständigkeit noch offen; Zielperson ist Verantwortliche mit Zuständigkeit an diesem Standort | GR-ORG-005 |
| Angebote anfordern, Angebot erfassen | T-03 aus Offen, sonst keine | Schrittbezug; Anbieter-E-Mail (TK-01); nach Beauftragung des Schritts bleibt das Angebot „Ungeprüft“ und ist als verspätet erkennbar | GR-REP-009 |
| Angebot bewerten oder ablehnen | keine | Ablehnung nur bei „Ungeeignet“ und mit Grund | GR-REP-003 |
| Freigabe anfragen mit Vormerkung | keine | noch keine Vorgangsfreigabe, geplante Gesamtkosten über 10.000 €, keine andere offene Anfrage (TK-06) | GR-REP-006, GR-REP-019, GR-REP-023 |
| Anfrage zurückziehen | keine | nur bei offener Anfrage; erst danach darf die Vormerkung gewechselt werden | GR-REP-008 |
| Freigabe entscheiden *(nur Geschäftsführung)* | keine | Zustimmung mit Rahmen für das vorgemerkte Angebot; Ablehnung nur mit Grund | GR-REP-006, GR-REP-012 |
| Angebot fest auswählen | T-18 aus Angebote offen, T-19 aus Ergebnis prüfen | geeignet, aktueller Schritt, Auswahl noch nicht gesperrt, ausreichende Freigabe: bestehende Vorgangsfreigabe, sonst Zustimmung der Geschäftsführung für genau dieses Angebot innerhalb des Rahmens oder bis 10.000 € die mit der Auswahl entstehende Verantwortlichenfreigabe; erzeugt genau einen Auftragsmailentwurf | GR-REP-004 bis GR-REP-008, GR-REP-023, GR-INT-007 |
| Mailentwurf bearbeiten | keine | nur Empfänger, Betreff, Inhalt; Bezüge zu Auswahl, Angebot und Umfang sind unveränderlich | GR-INT-007 |
| Auftragsmail absenden, Versandergebnis klären | T-05 bei bestätigtem Erfolg | siehe Abschnitt 6 | GR-INT-008 |
| Verantwortlichenfreigabe erteilen (ohne Angebot) | keine | nur ohne bestehende Vorgangsfreigabe und bei geplanten Gesamtkosten bis 10.000 € | GR-REP-014, GR-REP-023 |
| Auftragserteilung dokumentieren, extern oder direkt | T-05, T-04 oder T-09 | tatsächlicher Zeitpunkt, Nachweis, ausreichende Freigabe, kein anderer aktiver Auftrag | GR-REP-014, GR-INT-008, TK-04 |
| Termin setzen oder ändern | keine | nur am Auftrag; die frühere Version bleibt erhalten | GR-REP-020 |
| Durchführung melden | T-06 | Auftrag eindeutig zugeordnet; er gilt danach als durchgeführt und nicht mehr aktiv | GR-REP-016 |
| Ergebnis negativ bewerten | keine | Grund ist Pflicht | GR-REP-017 |
| Erfolg bestätigen | T-07 | kein aktiver Auftrag | GR-REP-017 |
| Zur Angebotsbearbeitung zurückkehren | T-08 | negatives Ergebnis mit Grund; legt einen neuen Schritt an | GR-REP-017 |
| Folgeschritt direkt anlegen | keine | negatives Ergebnis mit Grund | GR-REP-017 |
| Direktreparatur erfassen | T-02 aus Offen; in Ergebnis prüfen kein Wechsel | neuer Schritt, Kosten, Kenntnisstand; keine nachträgliche Freigabe | GR-REP-015, TK-08 |
| Kostenbeitrag ergänzen oder ersetzen | keine | Art (Ersatz oder Zusatz) ausdrücklich gewählt, Beleg, Wirkungszeitpunkt; keine weitere Freigabe bei bestehender Vorgangsfreigabe, sonst GR-REP-006 | GR-REP-011, GR-REP-023 |
| Stornieren, einschließlich Auftragsbeendigung | T-10 bis T-13, T-20 | aktiver Auftrag nur mit dokumentierter Beendigung; Ausgangsstatus wird gespeichert | GR-REP-018, TK-07 |
| Wieder öffnen | T-14 bis T-17, T-21 | Ziel höchstens der Ausgangsstatus der aktuellen Stornierung; Nachweise je Ziel | GR-REP-022, TK-05 |
| Korrektur erfassen | keine | Bezug auf den früheren Eintrag; Original bleibt erhalten | GR-HIST-003 |

Alle Befehle außer „Freigabe entscheiden“, „Klärungsfall übertragen“ und „Klärungsfall zu sich nehmen“ stehen ausschließlich der dem Vorgang zugeordneten verantwortlichen Person offen. „Freigabe entscheiden“ und „Klärungsfall übertragen“ stehen ausschließlich der Geschäftsführung offen, „Klärungsfall zu sich nehmen“ den Verantwortlichen mit Zuständigkeit am Standort des Falls. Abgelehnte Befehle ändern nichts und liefern einen Ablehnungsgrund, etwa `FREIGABE_FEHLT`, `AUSWAHL_GESPERRT`, `AKTIVER_AUFTRAG_VORHANDEN`, `VERSAND_UNGEKLAERT` oder `KEINE_BERECHTIGUNG`. Die Oberfläche zeigt ihn als verständlichen Satz an.

### 5.2 Kosten

Die Berechnung arbeitet auf den Kostenbeiträgen und einem optionalen **Kandidaten**. Ein Kandidat ist genau ein konkreter neuer Kostenbestandteil: das auszuwählende oder vorgemerkte Angebot, ein direkter Auftragsumfang oder ein Zusatz.

| Größe | Berechnung | Regeln |
| --- | --- | --- |
| Bisheriger Kostenstand | Summe der aktuellen Werte aller Kostenbeiträge von Aufträgen (in jedem Zustand) und Direktreparaturen | GR-REP-010, GR-REP-013 |
| Geplante Gesamtkosten | bisheriger Kostenstand plus Kandidat; bei einem Ersatz der neue Wert statt des ersetzten | GR-REP-010, GR-REP-011 |
| Geschäftsführungsfreigabe erforderlich | nur ohne Vorgangsfreigabe und bei geplanten Gesamtkosten über 1.000.000 Cent | GR-REP-005, GR-REP-006, GR-REP-023 |
| Ausgangswert | ursprünglicher Betrag des ersten Kostenbeitrags des Vorgangs (erste Wertzeile des Beitrags mit dem frühesten Wirkungszeitpunkt) | GR-REP-024 |
| Mehrkosten | bisheriger Kostenstand abzüglich Ausgangswert | GR-REP-024 |
| Kostenabweichung | `mehrkosten × 100 > ausgangswert × 20`, ganzzahlig in Cent; die 20 steht als Konstante `KOSTENABWEICHUNG_SCHWELLE_PROZENT` in `src/config` | GR-REP-024 |

Alternative Angebote desselben Schritts sind nie gleichzeitig Kandidat und werden deshalb nicht addiert. Mit der Auftragserteilung wird der Kandidat zum Kostenbeitrag und fällt aus der Planung heraus, sodass er nicht doppelt zählt. Feste Domänentests sind die fünf Rechenbeispiele unter „Anwendung der Kostenregeln“, die Grenzwerte 10.000,00 € und 10.000,01 € sowie die Abweichungsgrenze: Genau 20 % ist keine Kostenabweichung, 20 % plus 1 Cent schon.

### 5.3 Freigabe vor einer Beauftragung

```text
ausreichendeFreigabe(vorgang, kandidat):
  wenn vorgang.hatVorgangsfreigabe:
      gedeckt; keine weitere Freigabe, die Auswahl verweist auf die Vorgangsfreigabe (GR-REP-023)
  sonst:
      geplant = geplanteGesamtkosten(vorgang, kandidat)
      wenn geplant ≤ 10.000,00 €:
          Verantwortlichenfreigabe genügt. Bei fester Auswahl entsteht sie mit der Auswahl (GR-REP-005),
          ohne Angebot wird sie ausdrücklich erteilt (GR-REP-014).
      sonst:
          Es gibt eine Zustimmung der Geschäftsführung z mit z.rahmen ≥ geplant, und der Kandidat ist
          das von z vorgemerkte Angebot (GR-REP-006, GR-REP-008, GR-REP-012).
          Bei direkter Beauftragung ohne Angebot wird die zustimmende Entscheidung ausdrücklich
          gewählt; geprüft werden Rahmen und Betrag.
```

`hatVorgangsfreigabe` wird abgeleitet, nicht gespeichert: Es gibt eine verbindliche Auswahl oder eine direkte Beauftragung des Vorgangs mit Freigabebezug (Sicht `vorgang_freigabe`). Stornierung und Wiederöffnung ändern daran nichts. Eine Direktreparatur und eine extern dokumentierte Beauftragung ohne ausreichende Freigabe begründen sie nicht.

**Entscheidung zu O-01 (29.11.2026):** Die Freigabe gilt je Vorgang einmal. Eine Abgrenzung von Leistungsumfängen entfällt daher; der Leistungsumfang ist ein Textfeld an Angebot, Auftrag und Freigabe. Ersatz oder Zusatz wählt die verantwortliche Person ausdrücklich. Gegen Mehrkosten ohne vorherige Freigabe schützt nur die Kostenabweichungsliste (Abschnitt 5.2), die nachträglich informiert und nichts sperrt.

### 5.4 Historische Freigabeprüfung und Ausnahmeliste

Für jede Veranlassung, also jeden Auftrag und jede Direktreparatur, prüft der Kern, ob die damals erforderliche Freigabe vorher vorlag (GR-REP-021). Vergleiche mit unsicheren Zeitpunkten liefern „ja“, „nein“ oder „unklar“.

```text
pruefe(veranlassung V):
  wenn der Zeitpunkt von V unbekannt ist                            → UNGEKLÄRT
  wenn zu V sicher schon eine Vorgangsfreigabe bestand              → NICHT ERFORDERLICH
  summe = Werte aller Kostenbeiträge mit Wirkung bis V, einschließlich V
  wenn summe sicher ≤ 10.000 €                                      → NICHT ERFORDERLICH
  wenn eine belegte Zustimmung sicher vor V liegt, ihr Rahmen ≥ summe ist
       und ihr belegter Bezug auf diese Veranlassung passt          → AUSREICHEND
  wenn Zeitvergleich, Summe, Vorgangsfreigabe oder Belege unsicher sind
       oder der Kenntnisstand „nicht vollständig geprüft“ lautet    → UNGEKLÄRT
  sonst                                                             → FEHLEND (Eintrag in der Ausnahmeliste)
```

Spätere Zustimmungen liegen zeitlich nach V und zählen daher nie; ein belegter Verstoß bleibt bestehen (SZ-REP-015). Eine authentische frühere Zustimmung, die erst später erfasst wird, zählt mit ihrem tatsächlichen Entscheidungszeitpunkt (SZ-REP-016). Eine Direktreparatur nach bestehender Vorgangsfreigabe ist „nicht erforderlich“ und erscheint stattdessen bei den Kostenabweichungen; ohne Vorgangsfreigabe ist sie „fehlend“ (SZ-REP-017 A und B). Das Ergebnis wird je Veranlassung als Momentaufnahme gespeichert und nur bei neuen Daten oder Korrekturen neu berechnet. Jede Änderung des Ergebnisses erhält einen Historieneintrag. Die Ausnahmeliste ist eine Abfrage über die Ergebnisse FEHLEND und, getrennt davon, UNGEKLÄRT. Sie sperrt weder einen Übergang noch den Abschluss.

### 5.5 Nächste Aktion

Die Tabelle „Nächste Aktion und zuständige Person“ im Statusmodell wird als geordnete Regelliste umgesetzt. Die erste zutreffende Regel bestimmt Aktion und Zuständigkeit; weitere blockierende Sachverhalte, etwa eine ungeklärte historische Prüfung, kommen als Hinweise dazu. Jede Tabellenzeile erhält einen eigenen Test. Übersicht, Dashboard und Export verwenden dasselbe Ergebnis (GR-REP-019, ANF-REP-022).

### 5.6 Rechte

Der Akteur ist die in der Kopfzeile gewählte Demo-Person mit ihrer Rolle (GR-ORG-003). Die Auswahl wird in einem Cookie gehalten und bei jeder Anfrage serverseitig aufgelöst.

| Zugriffsweg | Verantwortliche | Geschäftsführung |
| --- | --- | --- |
| Übersicht, Filter, Export | nur eigene Vorgänge; Filter wirken innerhalb dieser Menge | alle Vorgänge |
| Detail, Historie, Nachrichten | eigene Vorgänge; fremde liefern „nicht gefunden“ (404) | alle, nur lesend |
| Quellen und Belege | alle zu eigenen Vorgängen, zu Klärungsfällen und zu selbst gestarteten Importläufen gehörenden Quellen, jeweils vollständig (TK-02) | alle |
| Klärungsliste | sehen alle Klärungsfälle; übernehmen nur Fälle an Standorten, an denen sie eine Zuständigkeit haben | sieht alle; überträgt an Verantwortliche mit Zuständigkeit am Standort des Falls |
| Operative Befehle | nur eigene Vorgänge | keine |
| Geschäftsführungsentscheidung treffen | nein | ja |
| Belegte historische Entscheidung der Geschäftsführung erfassen (SZ-INT-006) | ja, für eigene Vorgänge; entscheidende Person bleibt die Geschäftsführung | nein |
| Import starten und übernehmen | ja; Vorschläge mit eindeutiger Zuständigkeit einer anderen Person sieht und bestätigt nur diese (TK-09); Übernahme nur in die eigene Zuständigkeit | nein (GR-ORG-001) |

Die Abfrageschicht gibt Vorgänge nur über `sichtbareVorgaenge(akteur)` heraus; eine Lesefunktion ohne Akteur wird nicht exportiert. Fremde Vorgänge liefern 404 statt 403, damit nicht einmal ihre Existenz erkennbar ist. Klärungsfälle sind die einzige Ausnahme: Sie werden über eine eigene Abfrage für alle ausgeliefert.

## 6. Auftragsmail und Versand

```mermaid
sequenceDiagram
    actor V as Verantwortliche Person
    participant B as Befehl Auftragsmail absenden
    participant DB as Datenbank
    participant M as Mail-Port
    V->>B: Absenden ausdrücklich bestätigen
    B->>DB: Transaktion 1: Versuch ausstehend, Idempotenzschlüssel
    B->>M: senden(Nachricht, Schlüssel)
    M-->>B: Erfolg, Fehler oder unklar
    alt Erfolg
        B->>DB: Transaktion 2: Nachricht versandt, Auftrag und Kostenbeitrag, T-05 nach Beauftragt, Historie
    else Fehler
        B->>DB: Transaktion 2: Fehler sichtbar, Status bleibt Angebot ausgewählt
    else unklar oder Abbruch
        B->>DB: Transaktion 2: Ergebnis unklar, erneutes Senden gesperrt bis zur Klärung
    end
```

- „Absenden“ öffnet eine ausdrückliche Bestätigung; erst diese löst den Befehl aus (ANF-INT-009).
- Der Entwurf ist mit der Anbieter-Mailadresse des ausgewählten Angebots als Empfänger vorbelegt (GR-REP-009, GR-INT-007); die Adresse ist am Angebot Pflichtangabe.
- Vor dem Versand prüft der Befehl erneut Status, Freigabe und „kein anderer aktiver Auftrag“.
- Der externe Aufruf liegt zwischen zwei Transaktionen. Bricht der Ablauf dazwischen ab, wird ein ausstehender Versuch nach einer Frist automatisch „unklar“.
- Bei „unklar“ ist erneutes Senden gesperrt. „Versandergebnis klären“ nimmt entweder einen Zustellnachweis entgegen, dann folgt T-05 wie bei Erfolg, oder bestätigt die Nichtzustellung, dann ist ein neuer Versand nach ausdrücklicher Bestätigung möglich (GR-INT-008, SZ-INT-009).
- Genau ein Auftrag je Schritt ist zusätzlich durch `UNIQUE(auftrag.schritt)` abgesichert. Den Idempotenzschlüssel erhält auch der Mailanbieter, sofern er ihn unterstützt.
- Simulation: In der Demo-Leiste wird das Ergebnis des nächsten Versands festgelegt. Versendete Nachrichten landen als `.eml` in `var/outbox/` und lassen sich ansehen.
- Weitere Mails vom Typ „sonstige“ lassen sich aus dem Vorgang erstellen; ihr Versand erzeugt nie einen Auftrag.
- Für einen späteren produktiven Mailanbieter (O-05) ist festzulegen, welches Anbietersignal als Erfolg gilt, zum Beispiel die Annahme durch den Server oder eine Zustellbestätigung. Dann ändert sich nur der Adapter.

## 7. Import

| Stufe | Ergebnis | Regeln |
| --- | --- | --- |
| 1. Start | Excel-Upload oder „Mails abrufen“ legt einen Importlauf an | GR-INT-001 |
| 2. Einlesen | Quelle mit Original und SHA-256; eine bekannte Quelle wird wiedererkannt und nur verknüpft | GR-INT-005, GR-HIST-003 |
| 3. Zerlegen | Meldungen mit Fundstelle: Excel mit Blatt und Zeile sowie Spalte je Feld; Mail mit Message-ID und Absatz oder Anhang | GR-HIST-002 |
| 4. Interpretieren | Vorschläge (Neuanlage, Zuordnung, Ergänzung oder Änderung) mit Prüfhinweisen. Fehlende Eindeutigkeit wird zum Hinweis, nie zu einem geratenen Wert. | GR-INT-001, GR-INT-002 |
| 5. Abgleichen | Zuständigkeit über die Matrix, bei unklarem Themenbereich Klärungsfall; Vorgangs- und Schrittreferenzen; Kandidatensuche; Fingerprint gegen bereits übernommene Meldungen; Zeitkonflikt gegen neuere bestätigte Werte | GR-ORG-002, GR-ORG-005, GR-INT-005 |
| 6. Prüfen | Prüfscreen je Vorschlag: Quelle und Fundstelle, Ziel oder Kandidaten, Feld, alter und neuer Wert, Hinweise, Auswahl, Korrektur und Zurückstellen; Klärungsfälle mit „Zu mir nehmen“ | GR-INT-002, GR-INT-003, GR-ORG-005 |
| 7. Abschließen | „Einlesen abschließen“ führt ausgewählte gültige Vorschläge über die regulären Befehle aus, eine Transaktion je Bündel zusammengehöriger Vorschläge. Abgelehnte Befehle bleiben als Vorschlag mit Ablehnungsgrund stehen. | GR-INT-002, GR-INT-003 |

**Besondere Regeln**

- **Excel:** Format nach GR-INT-001 (Formatversion 1) mit Prüfung der Kopfzeile, einschließlich der Spalten `Anbieter` und `Anbieter_Mail` für Angebote. Eine Vorlage liegt unter `demo/`. Die Formatversion steht im Importcode, damit eine spätere Änderung klar abgegrenzt bleibt.
- **Mail:** Regeln für Vorgangsreferenzen (`D-…`), Standortnamen und je Themenbereich konfigurierbare Schlüsselwörter. Beträge und Daten im Text werden nur als Hinweis angeboten; die Absenderadresse wird als Anbieter-Mailadresse eines Angebots vorgeschlagen (GR-REP-009).
- **Entscheidungserklärungen:** Auswahl, Freigabe, Auftrag oder Erfolg entstehen nie allein aus Text. Ein solcher Vorschlag wird nur wirksam, wenn die bestätigende Person Person und Rolle, Inhalt, Bezug und tatsächlichen Zeitpunkt des Nachweises ausdrücklich geprüft hat. Sonst bleibt er Hinweis oder Beleg (GR-INT-004, SZ-INT-006).
- **Wiederholung und Dublette:** Gleicher Quellen-Hash bedeutet Wiederholung; die Vorschläge sind als „bereits übernommen“ markiert und wirkungslos. Gleicher fachlicher Fingerprint aus einer anderen Quelle ergibt eine mögliche Dublette mit Prüfhinweis. Wird sie als identisch bestätigt, wird die Meldung nur als weiterer Beleg verknüpft. Der Unique-Index auf `kostenbeitrag` sichert zusätzlich ab (SZ-INT-003).
- **Verspätete Informationen:** Ist der fachliche Zeitpunkt älter als der des aktuellen Werts, schlägt der Prüfscreen nur „als historischen Beleg ergänzen“ vor. Aktuelle Werte und Status werden nie automatisch zurückgesetzt (GR-INT-005, SZ-INT-008).
- **Rückstellung und Klärungsfälle (GR-INT-003, GR-ORG-005):** Zurückgestellte Vorschläge bleiben nach dem Abschluss dauerhaft bearbeitbar. Ein Vorschlag zur Neuanlage mit bekanntem Standort, aber unklarem Themenbereich ist zugleich Klärungsfall und erscheint in der für alle sichtbaren Klärungsliste. Nach „Zu mir nehmen“ oder „Übertragen“ legt die zuständige Person den Themenbereich fest und bestätigt; die Zuständigkeit stammt dann aus der Zuweisung, nicht aus der Matrix.

## 8. Oberfläche

| Seite | Inhalt | Rolle |
| --- | --- | --- |
| Dashboard | Verantwortliche: eigene Aktionen, offene Ergebnisprüfungen, Nachbesserungen, Hinweis auf die Klärungsliste. Geschäftsführung: offene Anfragen, Ausnahmen, Kostenabweichungen, Einstieg in die Übersicht | beide |
| Vorgänge | Übersicht mit Filtern nach Standort, Themenbereich, verantwortlicher Person und Status; Spalten wie der Export; Export-Schaltfläche | beide |
| Vorgang anlegen | Pflichtangaben; die ermittelte Zuständigkeit wird angezeigt; optional eine bereits durchgeführte Direktreparatur | Verantwortliche |
| Vorgangsdetail | Stammdaten; Schritte mit Angeboten, Auswahl, Auftrag oder Direktreparatur, Terminen und Ergebnis; Freigaben; Kosten (bisher, geplant, Rahmen, Ausgangswert und Mehrkosten); Nachrichten; Quellen mit Fundstellen; Historie mit Erfassungs- und Fachzeit. Es erscheinen nur erlaubte Aktionen. | beide |
| Mailentwurf | Empfänger, Betreff und Inhalt bearbeiten; Versandstand und Versuche; Absenden mit Bestätigung; Ergebnis klären | Verantwortliche |
| Freigaben | offene Anfragen mit vorgemerktem Angebot, Rahmen und geplanten Gesamtkosten; zustimmen oder begründet ablehnen | Geschäftsführung |
| Ausnahmen | belegte fehlende Freigaben und getrennt davon ungeklärte Sachverhalte; filterbar nach verantwortlicher Person, auch für abgeschlossene Vorgänge | Geschäftsführung |
| Kostenabweichungen | Vorgänge mit Mehrkosten über 20 % des Ausgangswerts mit Ausgangswert, Mehrkosten und Prozentwert; filterbar nach verantwortlicher Person, auch für abgeschlossene Vorgänge | Geschäftsführung |
| Klärungsliste | Klärungsfälle mit Quelle und Fundstelle für alle sichtbar; „Zu mir nehmen“ für Verantwortliche des Standorts, „Übertragen“ für die Geschäftsführung | beide |
| Import | Excel hochladen, Mails abrufen, Liste der Läufe, Prüfscreen je Lauf mit Zurückstellen | Verantwortliche |
| Demo-Leiste | Personenwahl mit Name und Rolle (immer sichtbar), Reset, Versandsimulation, Demo-Uhr | beide |

Übersicht und Export verwenden dasselbe Lesemodell und dieselben Filterparameter. Dadurch enthält der Export genau die angezeigten Vorgänge (ANF-INT-008). Die Spalten entsprechen SZ-INT-005; nicht bestimmte Werte bleiben leer und erscheinen nie als 0 €.

## 9. Demodaten, Betrieb und Abgrenzung

- **Seed:** sieben Personen (sechs Verantwortliche und Clara Fink), drei Standorte, drei Themenbereiche und die neun Zuständigkeiten aus dem Fachkontext. Dazu Vorführvorgänge in jedem Status und die Ausgangslage des Geschäftsfalls `D-NORD-01`.
- **Demodateien:** `demo/demo-meldungen.xlsx` und `demo/mailbox/` mit `demo-mail-101`, `demo-mail-102` und `demo-mail-200` gemäß den Szenarien.
- **Referenzen:** Neue Vorgänge erhalten `D-<STANDORT>-<laufende Nummer>`. Die Seed-Daten verwenden die Referenzen aus den Szenarien.
- **Kennzeichnung:** Ein dauerhaftes Banner „Demodaten, Rollensimulation ohne Anmeldung“. Der Demo-Reset stellt den Seed-Zustand wieder her.
- **Betrieb:** lokal mit Docker Compose für PostgreSQL und `npm run dev`. Für den Demo-Link eignet sich ein Container-Host oder ein Serverless-Host, jeweils mit verwaltetem PostgreSQL-Dienst. Öffentliches Hosting nur hinter einem vorgeschalteten Zugangsschutz, weil die Personenwahl keine Anmeldung ist.
- **Sicherheit:** Exportzellen werden als Text geschrieben, damit Eingaben wie `=…` nicht als Formel ausgeführt werden. HTML aus importierten Mails wird nur bereinigt oder als reiner Text angezeigt. Uploads und Importe haben Grenzen für Dateigröße, Zeilen- und Anhangszahl. Belege liegen in der Datenbank, nicht in einem öffentlich erreichbaren Verzeichnis.
- **Repository:** Das Repository ist öffentlich. Es enthält keine Zugangsdaten; `.env*` und `var/` stehen in `.gitignore`.
- **Technisch nicht im Umfang:** echte Anmeldung, Mandantenfähigkeit, produktiver Mailanbieter (O-05), Benachrichtigungen, Stammdatenpflege, Rechnungen und Zahlungen, KI-Extraktion, Datensicherung und Hochverfügbarkeit.

## 10. Teststrategie

| Ebene | Inhalt | Werkzeug |
| --- | --- | --- |
| Domänentests | alle 49 Statuspaare, Wächter, Kostenbeispiele, Grenzwerte (10.000,00 € und 10.000,01 €; genau 20 % und 20 % plus 1 Cent), Vorgangsfreigabe, alle vier Ergebnisse der historischen Prüfung, Obergrenzen der Wiederöffnung, nächste Aktion je Tabellenzeile | Vitest |
| Szenariotests | ein Test je SZ-*, eigene PostgreSQL-Datenbank je Szenario aus einer migrierten Vorlage mit Stammdaten (`CREATE DATABASE … TEMPLATE`), feste Uhr (02.11.2026, 08:00 Wien). Der Harness zeichnet die durchlaufenen Übergänge für die Rückverfolgbarkeitsprüfung auf. Ausgangsdaten entstehen über Builder, die dieselben Befehle verwenden; dadurch ist jede Ausgangslage gültig. | Vitest |
| Rechte-Negativtests | jeder Befehl als Clara und als fremde verantwortliche Person; jede Abfrage (Übersicht, Detail, Quellen, Historie, Export, Kandidatensuche) als fremde Person; Klärungsfälle: Übernahme nur am eigenen Standort, Übertragung nur durch die Geschäftsführung an Verantwortliche des Standorts | Vitest |
| Datenbank-Invarianten | partielle Unique-Indizes, CHECK-Bedingungen und Trigger direkt gegen PostgreSQL | Vitest |
| Ende-zu-Ende | Personenwahl und fremder Detailaufruf; Geschäftsfall `D-NORD-01`; Excel-Import mit Korrektur; Export der gefilterten Übersicht | Playwright |
| Rückverfolgbarkeit | Skript liest alle `SZ-*` mit ihren Anforderungslisten, alle `T-*` und die Phasenzuordnung aus `docs/`. Fehler: Anforderung ohne Szenario, Szenario ohne genau eine Phase, Szenario einer abgeschlossenen Phase (`projektstand.json`) ohne Test, nach P8 jeder Übergang, den kein Szenariotest durchläuft | CI |

```ts
// tests/szenarien/SZ-REP-009.test.ts
szenario('SZ-REP-009', async ({ gegeben, als, erwarte }) => {
  const v = await gegeben.vorgang('D-NORD-01').mitDurchgefuehrtemAuftrag(800_000);
  await als('Anna').ergebnisNegativ(v, 'Störung besteht weiter');
  const a = await als('Anna').folgeangebotErfassen(v, { betrag: 250_000, bewertung: 'GEEIGNET' });
  await erwarte(v).status('ERGEBNIS_PRUEFEN').keineFreigabeanfrage();  // Vorgangsfreigabe besteht
  await als('Anna').festAuswaehlen(a);
  await als('Anna').auftragsmailSenden(v, { simuliertesErgebnis: 'ERFOLG' });
  await erwarte(v).uebergaengeEnden(['T-19', 'T-05']).kostenstand(1_050_000)
    .kostenabweichung({ mehrkosten: 250_000, prozent: 31.25 });
});
```

Die Anforderungs-IDs eines Szenarios liest das Prüfskript aus den Abnahmeszenarien. Der Test nennt deshalb nur seine SZ-ID.

## 11. Phasenplan

| Phase | Inhalt | Danach vollständig grün | Aufwand in Personentagen |
| --- | --- | --- | --- |
| P0 Fundament | Projekt, Docker Compose mit PostgreSQL, CI, Schema und Migrationen, Seed, Personenwahl, Uhr, Unit of Work mit Historie, Sichtbarkeitsfunktion, Szenario-Builder, Prüfskript | Domänen- und Invariantentests der Grundlagen | 3–4 |
| P1 Vorgänge und Angebote | Anlage mit Zuständigkeit (T-01), Angebote anfordern und erfassen (T-03), Bewertung und Ablehnung, einfache Liste und Detailseite, Rechte auf allen bisherigen Wegen | SZ-REP-001 | 4–5 |
| P2 Kosten, Auswahl, Freigaben | Kostenberechnung mit Ausgangswert und Mehrkosten, Vorgangsfreigabe, Anfrage mit Vormerkung und Rückzug, Entscheidung, feste Auswahl mit Sperre (T-18), automatischer Mailentwurf, nächste Aktion | SZ-REP-002, -003, -006, -007, -023 | 6–8 |
| P3 Beauftragung | Versandablauf mit Simulation, Klärung unklarer Ergebnisse, externe und direkte Erteilung (T-04, T-05), Termine, verspätete Angebote | SZ-ORG-001, SZ-REP-004, -005, -008, -012, SZ-INT-004, -009, -010 | 5–7 |
| P4 Ausführung und Nachbesserung | Durchführung (T-06), Ergebnis und Abschluss (T-07), Rückkehr (T-08), direkter Folgeweg (T-19), Folgeauftrag ohne Angebot (T-09), Kostenbeitrag ersetzen oder ergänzen, höchstens ein aktiver Auftrag | SZ-REP-009, -010, -011, -013, -019, -021, -022 | 4–5 |
| P5 Direktreparatur, Stornierung, Ausnahmen | T-02, Stornierung (T-10 bis T-13, T-20), Wiederöffnung (T-14 bis T-17, T-21), unsichere Zeitpunkte, historische Freigabeprüfung, Ausnahmeliste | SZ-REP-014, -015, -016, -017, -018, -024, -025 | 5–7 |
| P6 Dashboards und Export | Dashboards beider Rollen, Filter, offene Anfragen, Ausnahmeliste, Kostenabweichungsliste, Klärungsliste (Anzeige), Excel-Export aus demselben Lesemodell | SZ-ORG-002, SZ-DASH-001, -002, -004, SZ-INT-005 | 4–5 |
| P7 Import | Excel und Mail, Quellen und Meldungen, Prüfscreen, Übernahme über Befehle, Wiederholungen und Dubletten, Zeitkonflikte, Entscheidungserklärungen, Rückstellung, Klärungsfälle zu sich nehmen und übertragen, Korrekturen | SZ-ORG-003, -004, SZ-REP-020, SZ-DASH-003, SZ-INT-001, -002, -003, -006, -007, -008, SZ-HIST-001, -002 | 8–10 |
| P8 Abnahme | Gesamtlauf aller Szenarien, Playwright-Pfade, Vorführdrehbuch für den Geschäftsfall, Dokumentation nachziehen | alle 45 Szenarien | 3–4 |

**Meilensteine**

- **M1 nach P4:** Der Geschäftsfall `D-NORD-01` (Fachkontext, Schritte 1 bis 7) ist in der Oberfläche vollständig vorführbar.
- **M2 nach P6:** Die Steuerung ist komplett: Stornierung, Wiederöffnung, Direktreparaturen, Ausnahmeliste, Dashboards und Export.
- **M3 nach P8:** Importe sind fertig, alle 45 Szenarien grün, Abnahmevorführung.

Die Reihenfolge folgt den Abhängigkeiten der Szenarien: Ausgangsdaten entstehen über Befehle, daher braucht etwa SZ-REP-009 die Befehle aus P4. Der Import kommt zuletzt, weil er auf allen Befehlen aufbaut. Mit zwei Personen können Excel- und Mail-Leser samt Fingerprints ab P3 parallel entstehen, die Dashboards ab P2.

### Aufwand bei KI-gestützter Umsetzung

Die Personentage oben gelten für eine klassische Umsetzung, bei der ein Mensch den Code schreibt. Schreibt eine KI wie Claude Code Code und Tests, bleiben für die steuernde Person vor allem Klären, Prüfen und Entscheiden. Die folgende Schätzung beschreibt diesen eigenen Aufwand bis zu einem vorzeigbaren Prototyp mit Demo-Link. Es sind grobe Erfahrungswerte, keine Zusage.

| Phase | Eigene Tätigkeit | Eigene Stunden |
| --- | --- | --- |
| Vorbereitung | Plan lesen und freigeben, Konten für Hosting des Demo-Links klären, Werkzeuge bereitstellen | 2–4 |
| P0 | Entwicklungsumgebung mit Node.js und Docker einrichten, Anwendung zum ersten Mal starten, CI prüfen | 3–5 |
| P1 | Anlage und Angebotserfassung ausprobieren, Rechte mit Personenwechsel prüfen | 2–3 |
| P2 | Auswahl, Freigabeanfragen, Vorgangsfreigabe und Grenzfälle durchspielen | 4–6 |
| P3 | Mailentwurf, Versand mit allen drei Ergebnissen und externe Erteilung prüfen | 3–5 |
| P4 | Geschäftsfall `D-NORD-01` vollständig durchspielen | 3–4 |
| P5 | Stornierung, Wiederöffnung und Ausnahmeliste prüfen | 4–6 |
| P6 | Dashboards beider Rollen und den Export bewerten | 2–4 |
| P7 | Importe mit Demodateien testen, Prüfscreen bewerten, Klärungsliste ausprobieren | 5–8 |
| P8 | Abnahme, Feinschliff der Oberfläche, Vorführdrehbuch | 4–6 |
| Demo-Link | Hosting einrichten, Zugangsschutz und automatischen Demo-Reset festlegen | 2–4 |
| **Summe** | | **34–55** |

Mit etwa 20 % Puffer für Unerwartetes ergeben sich **40–65 Stunden** eigener Aufwand. Die Kalenderzeit hängt von der verfügbaren Zeit ab: bei 10 Stunden pro Woche etwa 4–7 Wochen, bei 20 Stunden pro Woche etwa 2–4 Wochen.

**Was den Aufwand bestimmt**

- **Antwortzeit bei Rückfragen.** Lücken in der Spezifikation, die erst während der Umsetzung auffallen, blockieren die betroffene Phase, bis sie entschieden sind.
- **Prüftiefe.** Die Szenariotests prüfen die Fachlogik. Die eigene Prüfung konzentriert sich auf Oberfläche, Verständlichkeit und die getroffenen Annahmen.
- **Ansprüche an die Gestaltung.** Feinschliff der Oberfläche ist der am schwersten planbare Teil.
- **Nutzungsgrenzen des KI-Abos.** Sie können lange Sitzungen unterbrechen und verlängern dann die Kalenderzeit, nicht den eigenen Aufwand.

**Demo-Link:** Mit PostgreSQL eignen sich sowohl ein kleiner Container-Host als auch ein Serverless-Host wie Vercel, jeweils mit einem verwalteten PostgreSQL-Dienst. Weil alle Betrachtenden dieselben Demodaten verändern, setzt ein nächtlicher Reset den Seed-Zustand wieder her. Ein einfacher Zugangsschutz, zum Beispiel ein Passwort für den ganzen Link, ersetzt die fehlende Anmeldung (Abschnitt 9).

**Kleinere erste Referenz:** Ohne den Import (P7) spart man etwa 6–10 Stunden eigenen Aufwand. Der Import gehört aber zum festgelegten Umfang (GR-INT-001) und müsste nachgereicht werden.

## 12. Festlegungen und Entscheidungsstand

### Technische Festlegungen

Beim Übersetzen in Code sind Lücken in der Spezifikation aufgefallen. Sie sind entschieden. Zeigt sich bei der Umsetzung, dass eine Festlegung nicht trägt, wird sie geändert und in Spezifikation und Plan nachgezogen.

| ID | Frage | Festlegung | Betrifft |
| --- | --- | --- | --- |
| TK-01 | Woher kommt der vorbelegte Empfänger der Auftragsmail? | **Entscheidung des Auftraggebers (29.11.2026).** Jedes Angebot speichert die Mailadresse des Anbieters als Pflichtangabe: bei Eingang per Mail die Absenderadresse, bei vorheriger ausgehender Anfrage die Empfängeradresse dieser Mail, sonst manuell. Die Auftragsmail verwendet sie als Empfänger (GR-REP-009, GR-INT-007). | P1, P2 |
| TK-02 | Darf eine verantwortliche Person eine Originalquelle vollständig sehen, wenn sie auch Meldungen fremder Zuständigkeit enthält? | **Entscheidung des Auftraggebers (29.11.2026).** Ja. Quellen sind nicht beschränkt: Wer einen Vorgang, einen Klärungsfall oder einen selbst gestarteten Importlauf sehen darf, sieht alle zugehörigen Quellen vollständig. Beschränkt sind nur Vorgänge im System, nicht die Daten von außen (GR-ORG-001). | P7 |
| TK-03 | Wer sieht Vorgänge mit offener Zuständigkeit? | **Entscheidung des Auftraggebers (29.11.2026).** Der Standort ist immer bekannt. Ist der Themenbereich unklar, entsteht ein Klärungsfall: kein Vorgang, kein Status, für alle sichtbar. Eine Verantwortliche mit Zuständigkeit an diesem Standort nimmt ihn zu sich, oder die Geschäftsführung überträgt ihn an eine solche Verantwortliche; die Matrix gilt dafür nicht. Danach ist er nur für die zuständige Person und die Geschäftsführung sichtbar (GR-ORG-005). Dass die Geschäftsführung keine Importe startet, folgt aus GR-ORG-001 (Festlegung im Plan). | P7 |
| TK-04 | Wie wird eine belegte, bereits außerhalb erfolgte Beauftragung ohne ausreichende vorherige Freigabe erfasst? | **Festlegung im Plan.** Neue Beauftragungen ohne Deckung werden abgelehnt. Eine belegte vergangene Erteilung wird als Tatsache erfasst, setzt Beauftragt und wird historisch geprüft, gegebenenfalls als fehlende Freigabe in der Ausnahmeliste. Sie begründet keine Vorgangsfreigabe (GR-REP-023). | P3 |
| TK-05 | In welchem Schritt entsteht bei Wiederöffnung nach Beauftragt (T-16) der neu nachgewiesene Auftrag? | **Festlegung im Plan.** In einem neuen Reparaturschritt, angelegt in derselben Aktion; der frühere Auftrag bleibt beendet, ein Schritt hat höchstens einen Auftrag. | P5 |
| TK-06 | Darf ein Vorgang mehrere offene Freigabeanfragen gleichzeitig haben? | **Festlegung im Plan.** Nein, höchstens eine. Das passt zu GR-REP-008 und hält die nächste Aktion eindeutig. | P2 |
| TK-07 | Wird die Beendigung eines aktiven Auftrags eigenständig oder zusammen mit der Stornierung dokumentiert? | **Festlegung im Plan.** Zusammen im Stornierungsdialog; ohne Beendigungsnachweis wird die Stornierung abgelehnt (SZ-REP-014). So entsteht kein Zustand „Beauftragt ohne aktiven Auftrag“. | P5 |
| TK-08 | Kann eine Direktreparatur auch in Angebote offen, Angebot ausgewählt oder Beauftragt erfasst werden? | **Festlegung im Plan.** Nein. Das Statusmodell sieht sie nur aus Offen (T-02) und in Ergebnis prüfen vor; andere Fälle werden abgelehnt. | P5 |
| TK-09 | Wer sieht und bestätigt Importvorschläge, die eindeutig einer anderen Person zugeordnet sind? | **Festlegung im Plan** (folgt aus GR-ORG-001 und GR-ORG-002). Nur die zuständige Person sieht und bestätigt den Vorschlag, auch wenn eine andere Person den Import gestartet hat. Die importierende Person sieht die Originalquelle, aber nicht den Vorschlag. | P7 |
| TK-10 | Kann ein abgelehntes Angebot neu bewertet werden? | **Festlegung im Plan.** Nein. Die Ablehnung schließt die Bewertung des Angebots ab; Bewertung und Ablehnung bleiben in der Historie. Ein Eingangszeitpunkt in der Zukunft wird abgelehnt. | P1 |

### Stand der Fachentscheidungen

| ID | Stand |
| --- | --- |
| O-01 | **Entschieden (29.11.2026).** Die Freigabe gilt je Vorgang (Vorgangsfreigabe); danach keine weitere Freigabe für Folgereparaturen, Zusätze und Betragsänderungen. Mehrkosten über 20 % des Ausgangswerts zeigt die Kostenabweichungsliste der Geschäftsführung. In GR-REP-010 bis GR-REP-012, GR-REP-023 und GR-REP-024 festgelegt; technisch Abschnitte 5.2 bis 5.4. |
| O-02 | Geklärt (GR-ORG-001). |
| O-03 | **Entschieden (29.11.2026).** Abgeschlossen ist endgültig; es gibt keinen Übergang aus Abgeschlossen. Erneuter Bedarf wird als neuer Vorgang angelegt. |
| O-04 | **Entschieden (29.11.2026).** Alle Vorschläge sind übernommen. Rückzug einer Anfrage und Rückstellung von Importvorschlägen sind fest eingebaut, ohne Schalter; das Excel-Format gilt als Formatversion 1. |
| O-05 | **Für den Prototyp entschieden (29.11.2026).** Der Mailversand wird simuliert (Abschnitt 6). Offen bleibt nur die Wahl eines produktiven Anbieters; dann wird der Adapter ersetzt und festgelegt, welches Anbietersignal als Erfolg gilt. |


## 13. Risiken

| Risiko | Gegenmaßnahme |
| --- | --- |
| Kosten- und Freigabelogik ist an Randfällen falsch | Reiner Domänenkern zuerst in P2; Tabellen- und Grenzwerttests; alle Kostenbeispiele als feste Tests |
| Mehrkosten ohne vorherige Freigabe (Entscheidung O-01) | Die Kostenabweichungsliste ab 20 % macht sie sichtbar. Schwelle und Freigabegrenze sind Konstanten in `src/config` und leicht änderbar. |
| Rechtelücke über Nebenwege wie Export, Quellen, Kandidatensuche oder Fehlermeldungen | Eine Sichtbarkeitsfunktion für alle Abfragen, Negativtests je Zugriffsweg, 404 statt 403 |
| Historie unvollständig durch direkte Schreibzugriffe | Nur die Unit of Work schreibt; der Architekturtest verbietet Datenbankzugriffe aus Oberfläche und Import; Trigger machen die Historie unveränderlich |
| Freitext-Mails lassen sich schlecht interpretieren | Regeln erzeugen nur Vorschläge mit Hinweisen; Korrektur und Zuordnung im Prüfscreen sind der Normalfall, nicht die Ausnahme |
| Doppelte Beauftragung bei unklarem Versand | Sperre bis zur Klärung, Idempotenzschlüssel, eindeutiger Auftrag je Schritt in der Datenbank |
| Der Mailanbieter nach O-05 liefert andere Signale | Adapter; die Fachlogik kennt nur Erfolg, Fehler und unklar |

## 14. Definition of Done

Eine Phase gilt als fertig, wenn

- alle ihr zugeordneten Szenarien und Domänentests grün sind,
- jeder neue Befehl Negativtests als Clara und als fremde verantwortliche Person hat,
- jeder Szenariotest die erwarteten Historieneinträge prüft: Person, Rolle, Objekt, Feld, alter und neuer Wert, Quelle und gegebenenfalls Fachzeit,
- der Rückverfolgbarkeitscheck keine neuen Lücken meldet,
- die Funktion in der Oberfläche bedienbar ist,
- Abweichungen von Spezifikation oder Festlegungen (TK-, O-Punkte) in den Dokumenten nachgezogen sind.

## 15. Nächste Schritte

1. ~~P0 umsetzen~~ – abgeschlossen am 08.12.2026: Projektgerüst, PostgreSQL lokal und in der CI, Grundschema mit Triggern, Seed, Personenwahl, Demo-Uhr, Unit of Work mit Historie und Anfragekennung, Sichtbarkeitsfunktion, Szenario-Harness, Rückverfolgbarkeitsprüfung, Architekturtest. Die Builder-Methoden für Ausgangsdaten entstehen mit den Befehlen ab P1, weil sie dieselben Befehle verwenden.
2. ~~P1 umsetzen~~ – abgeschlossen am 08.12.2026: Vorgangsanlage mit Zuständigkeit und Schritt 1, Angebote anfordern und erfassen (T-03), Bewertung und Ablehnung (TK-10), Detailseite mit Schritten, Angeboten und Historie, Rechte-Negativtests für jeden Befehl, SZ-REP-001 grün; Playwright-Pfad für Anlage, Angebot und fremden Detailaufruf.
3. P2 umsetzen, danach Phase für Phase fortfahren (Abschnitt 11) und nach jeder Phase die zugeordneten Szenarien prüfen.
4. Zeigt sich beim Umsetzen eine Lücke, wird sie entschieden und in Spezifikation und Plan nachgetragen, bevor weitergebaut wird.
