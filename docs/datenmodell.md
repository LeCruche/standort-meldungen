# Fachliches Datenmodell

Das Modell beschreibt fachliche Informationen, keine technische Datenbankstruktur. **Festgelegt** sind die Inhalte und Konsistenzregeln aus dem Regelkatalog; die Aufteilung in Objekte und Attribute ist mit O-04 bestätigt und mit U-01 auf den reduzierten Umfang angepasst. IDs sind fachliche Referenzen, keine Festlegung auf ein Speicherverfahren.

Notation: **P** = Pflicht bei fachlich bestätigter Anlage; **B** = bedingt erforderlich; **O** = optional. Eine noch nicht bestätigte Importzeile oder Postfachmail darf unvollständige Werte enthalten, ein übernommenes Objekt muss seine Pflichtangaben erfüllen. Nicht bekannte Werte werden nicht erfunden.

## Organisation

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Person | P: Personenreferenz, Anzeigename, Rolle; Demodatenkennzeichnung | Genau eine der zwei Rollen in der Demo; 0..n Zuständigkeiten, Vorgänge und Handlungen |
| Rolle | Feste Werte Geschäftsführung / Verantwortliche | Als fachlicher Wert an Person; damaliger Rollenwert zusätzlich an Entscheidung/Handlung |
| Standort | P: Referenz, Name | 0..n Vorgänge und Zuständigkeitszuordnungen |
| Themenbereich | P: Referenz, Name | 0..n Vorgänge und Zuständigkeitszuordnungen |
| Zuständigkeitszuordnung | P: Standort, Themenbereich, verantwortliche Person | Je vordefinierter Kombination genau eine Person; dieselbe Person in mehreren Kombinationen |

Rolle ist ein eigener fachlicher Begriff, benötigt für zwei feste Werte aber kein eigenes pflegbares Objekt. Die vordefinierte Matrix steht im [Fachkontext](fachkontext.md); GR-ORG-001 bis GR-ORG-004 bestimmen die Verwendung.

## Vorgang, Reparatur und Kosten

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Vorgang | P: Vorgangsreferenz, Standort, Themenbereich, aktueller Verantwortlicher, Beschreibung, aktueller Status (sieben Werte gemäß GR-REP-016), Anlagezeitpunkt; B: Ausgangsstatus der aktuellen Stornierung; abgeleitet: zulässige Wiederöffnungsziele, Kosten, Vorgangsfreigabe, Ausgangswert, Mehrkosten, Kostenabweichung, letzte Änderung, nächste Aktion | Genau 1 Standort, Themenbereich und Verantwortlicher; 1..n Schritte; 0..n Anfragen, Entscheidungen, Quellenbezüge und Nachrichten |
| Reparaturschritt | P: Schrittreferenz, Vorgang, Reihenfolge, Leistungsbeschreibung; O: Bezug auf vorherigen Schritt, Ergebnis und Zeitpunkt; B: Grund bei negativem Ergebnis, prüfende Person/Rolle, ausgewähltes Angebot mit Auswahlzeitpunkt/-person/-rolle und deckendem Freigabebezug | Genau 1 Vorgang; 0..n angefragte Anbieter und Angebote; 0..n Direktreparaturen, davon höchstens eine nicht abgelehnte; 0..1 Auftrag; höchstens 1 verbindliche Angebotsauswahl, und nie Auswahl und Direktreparatur zugleich |
| Angefragter Anbieter | P: Schritt, Anbieter-Mailadresse, Quelle (versendete Anfragemail oder Importzeile), Zeitpunkt; O: Anbieterbezeichnung | Genau 1 Schritt; entsteht nur durch erfolgreichen Versand einer Anfragemail oder den Excel-Import, nie durch eine eigene Eingabe; dient der Zuordnung eingehender Angebotsmails (GR-INT-001) |
| Angebot | P: Angebotsreferenz, Schritt, Anbieterbezeichnung, Anbieter-Mailadresse, Leistungsumfang, Bruttobetrag EUR, Eingangszeitpunkt, Erfassungszeitpunkt, Herkunft (Postfach oder manuell), Bewertung; B: Ablehnungsbegründung bei Ablehnung, Postfachmail als Beleg bei Herkunft Postfach | Genau 1 Schritt; Auswahl referenziert dieses Angebot; eine Vormerkung in einer Freigabeanfrage ist noch keine Auswahl; verspätet aus Eingang und Auftragserteilung ableitbar |
| Direktreparatur | P: Schritt, Anbieterbezeichnung, Anbieter-Mailadresse, Leistungsumfang, Bruttobetrag EUR, Erfassungszeitpunkt, Person/Rolle, Zustand (Freigabe angefragt / freigegeben / erteilt / nicht freigegeben); B: deckender Freigabebezug ab freigegeben | Genau 1 Schritt; 0..1 Auftrag nach tatsächlicher Erteilung (per Auftragsmail oder extern); 0..1 Auftragsmailentwurf. Beauftragung ohne Angebot nach GR-REP-015; kein künstliches Angebot. Eine freigegebene Direktreparatur ist wie eine feste Auswahl gesperrt; nach Ablehnung der Geschäftsführung kann im selben Schritt eine neue mit anderem Umfang geplant werden |
| Auftrag | P: Auftragsreferenz, Schritt, Anbieterbezeichnung, Anbieter-Mailadresse, Leistungsumfang, Erteilungsart (Auftragsmail, extern, Altbestand), Zustand (aktiv, durchgeführt, beendet); B: Bruttobetrag EUR (nur beim Altbestand optional), tatsächlicher Erteilungszeitpunkt und Nachweis (nicht beim Altbestand), bestätigende Person/Rolle, Freigabebezug, Bezug auf Angebot oder Direktreparatur, Durchführungs- beziehungsweise Beendigungszeitpunkt und -nachweis | Genau 1 Schritt; 0..n Termine; 0..1 erteilende Nachricht |
| Termin | P: Referenz, Auftrag, Datum und Uhrzeit; O: Hinweis; bei Änderung alte/neue Werte über die Historie | Genau 1 Auftrag; aktuell gültiger Termin eindeutig erkennbar |

**Begründung:** Der Schritt trennt frühere Angebote von Folgeangeboten. Die feste Auswahl ist ein Attributbezug am Schritt mit eigenem Historienereignis und automatisch zugeordnetem Mailentwurf. Die Direktreparatur hält die Angaben einer Beauftragung ohne Angebot fest, bis der Auftrag tatsächlich erteilt ist; so entsteht weder ein künstliches Angebot noch ein Auftrag vor der Erteilung. Der Auftrag entsteht erst mit der tatsächlichen Erteilung beziehungsweise als Bestandsauftrag beim Excel-Import.

**Vorgangskosten (GR-REP-010, GR-REP-024):**

- Kosten = Summe der Beträge aller Aufträge in jedem Zustand. Ein Bestandsauftrag ohne Betrag zählt nicht und wird als „Betrag unbekannt“ angezeigt.
- Geplante Gesamtkosten = Kosten zuzüglich des konkret betrachteten neuen Betrags (vorgemerktes oder auszuwählendes Angebot beziehungsweise Direktreparatur). Alternativen werden nicht addiert; mit der Erteilung wird der Betrag Teil der Kosten und zählt nicht doppelt.
- Ausgangswert = Betrag des ersten Auftrags mit bekanntem Betrag; Mehrkosten = Kosten abzüglich Ausgangswert. Eine Kostenabweichung liegt vor, wenn die Mehrkosten 20 % des Ausgangswerts übersteigen; sie ist eine Information und kein Freigabegrund.

Es gibt kein Rechnungs-, Zahlungs- oder Kostenkorrekturobjekt (GR-REP-013).

## Freigabe

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Freigabeanfrage | P: Referenz, Vorgang, angefragter Gesamtkostenrahmen, Leistungsumfang, auslösende Person/Rolle und Zeitpunkt, Zustand (offen / entschieden / zurückgezogen); B: vorgemerktes Angebot oder angefragte Direktreparatur; bei Rückzug Person/Zeitpunkt | Genau 1 Vorgang; höchstens 1 offene Anfrage je Vorgang; 0..1 Entscheidung |
| Freigabeentscheidung | P: Referenz, Vorgang, Art (Geschäftsführung / Verantwortliche), entscheidende Person, damalige Rolle, Entscheidungszeitpunkt, Entscheidung (zugestimmt / abgelehnt), betrachteter Vorgangsgesamtbetrag und Leistungsbezug; B: genehmigter Rahmen bei Zustimmung, Begründung bei Ablehnung, Anfragebezug bei Geschäftsführung | Verantwortlichenfreigabe entsteht mit der Auswahl beziehungsweise Direktreparatur ohne Anfrage |

**Vorgangsfreigabe (abgeleitet, GR-REP-023):** Die erste ausreichend freigegebene verbindliche Auswahl beziehungsweise Direktreparatur begründet sie; beim Altbestand ab Beauftragt der importierte Bestandsauftrag. Ab ihr entstehen für diesen Vorgang keine Freigabeanfragen und keine weiteren Freigabeentscheidungen; weitere Auswahlen und Direktreparaturen verweisen auf sie.

## Import, Kommunikation und Belege

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Excel-Import | P: Referenz, auslösende Person, Startzeitpunkt, Originaldatei mit Prüfsumme, Formatversion | 1..n Importzeilen; eine bereits importierte Datei wird wiedererkannt (GR-INT-005) |
| Importzeile | P: Import, Zeilennummer, Originalwerte (Standort, Themenbereich, Status, Anbieter, Anbieter-Mail, Beschreibung, Betrag), Zustand (offen / übernommen / abgewählt / fehlerhaft), Prüfhinweise; B: zuständige Person, bei Klärungsfall Übernahme oder Übertragung mit Person, Rolle und Zeitpunkt sowie festgelegter Themenbereich, angelegter Vorgang | Genau 1 Import; 0..1 Vorgang; ohne Themenbereich ein Klärungsfall (GR-ORG-005) |
| Postfachmail | P: Message-ID, Absendername und -adresse, Mailzeitpunkt, Betreff, Text, Originalinhalt, Abrufzeitpunkt, Zustand (nicht zugeordnet / zugeordnet / übernommen / verworfen); B: Mailbezug (In-Reply-To), zugeordneter Vorgang und Schritt mit Art der Zuordnung (Antwort auf Anfragemail, Referenz, Anbieteradresse, manuell), entstandenes Angebot, Verwerfungsgrund | 0..1 Vorgang; 0..1 Angebot; eine bereits abgerufene Mail wird wiedererkannt |
| Ausgehende Nachricht | P: Referenz, Vorgang, Art (Anfragemail / Auftragsmail), Empfänger, Betreff, Inhalt, Zustand (Entwurf / versandt / Fehler), Ersteller, Message-ID nach Versand; B: Schritt bei Anfragemail; auslösende Auswahl oder Direktreparatur bei Auftragsmail; Versandbestätigung durch Person/Zeitpunkt, Versuche mit Ergebnis | Genau 1 Vorgang; Anfragemail: 0..1 angefragter Anbieter und 0..n Antworten im Postfach; Auftragsmail: 0..1 erteilter Auftrag, pro Auswahl beziehungsweise Direktreparatur ein Entwurf, beim Öffnen kein Duplikat |
| Historieneintrag | P: Referenz, Erfassungszeitpunkt, handelnde Person mit damaliger Rolle, Objekt/Feld, alter/neuer Wert, Quelle (Importzeile, Postfachmail) oder manuelle Aktion, Ereignisart; B: abweichender fachlicher Zeitpunkt, Übergangs-ID | Genau 1 betroffenes Objekt pro Eintrag; zusammengehörige Einträge einer Aktion gruppierbar |

Manuelle Anlage und Änderung haben statt einer Quelldatei einen manuellen Aktionsnachweis.

## Beziehungen im Überblick

```mermaid
erDiagram
    PERSON ||--o{ ZUSTAENDIGKEIT : hat
    STANDORT ||--o{ ZUSTAENDIGKEIT : betrifft
    THEMENBEREICH ||--o{ ZUSTAENDIGKEIT : betrifft
    PERSON ||--o{ VORGANG : verantwortet
    STANDORT ||--o{ VORGANG : hat
    THEMENBEREICH ||--o{ VORGANG : gliedert
    VORGANG ||--|{ REPARATURSCHRITT : umfasst
    REPARATURSCHRITT ||--o{ ANGEFRAGTER_ANBIETER : fragt_an
    REPARATURSCHRITT ||--o{ ANGEBOT : hat
    REPARATURSCHRITT o|--o| ANGEBOT : waehlt
    REPARATURSCHRITT ||--o{ DIREKTREPARATUR : plant
    REPARATURSCHRITT ||--o| AUFTRAG : fuehrt_zu
    AUFTRAG ||--o{ TERMIN : hat
    VORGANG ||--o{ FREIGABEANFRAGE : hat
    VORGANG ||--o{ FREIGABEENTSCHEIDUNG : hat
    FREIGABEANFRAGE o|--o| FREIGABEENTSCHEIDUNG : beantwortet
    ANGEBOT o|--o{ FREIGABEANFRAGE : ist_vorgemerkt
    DIREKTREPARATUR o|--o{ FREIGABEANFRAGE : ist_angefragt
    EXCEL_IMPORT ||--|{ IMPORTZEILE : enthaelt
    IMPORTZEILE o|--o| VORGANG : legt_an
    POSTFACHMAIL o|--o| ANGEBOT : liefert
    NACHRICHT o|--o{ POSTFACHMAIL : wird_beantwortet
    VORGANG ||--o{ NACHRICHT : hat
    NACHRICHT o|--o| AUFTRAG : erteilt
    PERSON ||--o{ HISTORIENEINTRAG : handelt
```

## Konsistenzregeln und Kardinalitätspräzisierungen

| Bezug | Invariante / maßgebliche Geschäftsregel |
| --- | --- |
| Zuordnung | Genau eine aktuelle Verantwortlichkeit pro Vorgang, aus der Matrix oder aus Übernahme beziehungsweise Übertragung eines Klärungsfalls. GR-ORG-002, GR-ORG-005 |
| Klärungsfall | Importzeile mit bekanntem Standort und ohne Themenbereich: kein Vorgang und kein Status; Zuständigkeit nur durch Übernahme oder Übertragung. GR-ORG-005 |
| Status bei Anlage | Neu; nur beim Altbestand-Import der Status der Zeile, ab Beauftragt mit Bestandsauftrag. GR-REP-016, GR-INT-001 |
| Wiederöffnung | Je Stornierung bleibt der Ausgangsstatus erhalten (beim importierten Storniert: Neu). Wiederöffnung hat einen eigenen Historieneintrag und erzeugt weder neue Auswahl, doppelten Entwurf, Versand noch Auftragsreaktivierung. GR-REP-018, GR-REP-022 |
| Schritt und Ausführung | Je Schritt höchstens ein Auftrag und entweder eine Angebotsauswahl oder eine Direktreparatur; über alle Schritte höchstens ein aktiver Auftrag. GR-REP-002, GR-REP-015 |
| Auswahl | Ausgewähltes Angebot gehört zum aktuellen Schritt und ist geeignet; Vormerkung und feste Auswahl sind verschieden; die erforderliche Geschäftsführungsfreigabe liegt vor der festen Auswahl; eine bestehende Vorgangsfreigabe deckt weitere Auswahlen. GR-REP-003–009, GR-REP-023, GR-INT-007 |
| Freigabe | Rolle zum Entscheidungszeitpunkt bleibt erhalten. Ohne ausreichende Freigabe keine Beauftragung, auch keine externe. Eine ausstehende Anfrage ist keine Zustimmung. GR-ORG-003, GR-REP-012, GR-REP-014, GR-REP-023 |
| Kosten | Kosten sind die Summe der Auftragsbeträge; Angebot, Anfrage und Freigabe erzeugen keine Kosten. GR-REP-010, GR-REP-013 |
| Kostenabweichung | Ausgangswert und Mehrkosten werden aus den Aufträgen berechnet; ein Eintrag entsteht nur bei Mehrkosten über 20 % und erzeugt weder Freigabeaufgabe noch Sperre. GR-REP-024 |
| Termine | Höchstens ein aktuell gültiger Termin je Auftrag; ältere Versionen bleiben nachvollziehbar. GR-REP-020 |
| Belege | Jede übernommene Importzeile und jedes Angebot aus dem Postfach verweist auf seine Quelle; manuelle Handlungen auf die manuelle Aktion. GR-HIST-001, GR-HIST-002 |
| Import | Nur bestätigte gültige Zeilen und Mails werden übernommen; dieselbe Datei beziehungsweise Mail wird nicht zweimal übernommen. Aus Mails entstehen nur Angebote. GR-INT-002–005 |
| Mail | Eine Anfragemail erzeugt nie ein Angebot, eine Freigabe oder einen Auftrag; ihr erfolgreicher Versand vermerkt den angefragten Anbieter. Der automatische Auftragsmailentwurf verweist auf dieselbe Auswahl beziehungsweise Direktreparatur wie der spätere Auftrag. Bei Entwurf oder Fehler kein Auftrag und kein Statuswechsel. Erfolgreicher Versand erzeugt Erteilung und Beauftragt automatisch. GR-INT-007, GR-INT-008 |

## Entfallen (U-01, 08.12.2026)

Kostenbeitrag mit Ersatz und Zusatz, Direktreparatur im früheren Sinn (Nacherfassung einer bereits durchgeführten Reparatur ohne Auftrag), Freigabeprüfung bei Veranlassung samt Ausnahmeliste, unsichere Zeitpunkte, allgemeine Importvorschläge mit Feldänderungen und Korrekturbezug sowie Excel-Formatversion 1.
