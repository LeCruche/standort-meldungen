# Fachliches Datenmodell

Das Modell beschreibt fachliche Informationen, keine technische Datenbankstruktur. **Festgelegt** sind die Inhalte und Konsistenzregeln aus dem Regelkatalog. Die konkrete Aufteilung in Objekte und Attribute ist mit O-04 bestätigt und dient als fachliche Grundlage der Umsetzung. IDs sind fachliche Referenzen, keine Festlegung auf ein Speicherverfahren.

Notation: **P** = Pflicht bei fachlich bestätigter Anlage; **B** = bedingt erforderlich; **O** = optional. Ein ungeklärter Importvorschlag darf unvollständige Werte enthalten, ein übernommenes Objekt muss seine Pflichtangaben erfüllen. Nicht belegbare historische Werte werden nicht erfunden; ihre Unsicherheit wird ausdrücklich gespeichert.

## Organisation

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Person | P: Personenreferenz, Anzeigename, Rolle; Demodatenkennzeichnung | Genau eine der zwei Rollen in der Demo; 0..n Zuständigkeiten, Vorgänge und Handlungen |
| Rolle | Feste Werte Geschäftsführung / Verantwortliche | Als fachlicher Wert an Person; damaliger Rollenwert zusätzlich an Entscheidung/Handlung |
| Standort | P: Referenz, Name | 0..n Vorgänge und Zuständigkeitszuordnungen |
| Themenbereich | P: Referenz, Name | 0..n Vorgänge und Zuständigkeitszuordnungen |
| Zuständigkeitszuordnung | P: Standort, Themenbereich, verantwortliche Person | Je vordefinierter Kombination genau eine Person; dieselbe Person in mehreren Kombinationen |

Rolle ist ein eigener fachlicher Begriff, benötigt für zwei feste Werte aber kein eigenes pflegbares Objekt. Die vordefinierte Matrix steht ausschließlich im [Fachkontext](fachkontext.md); GR-ORG-001 bis GR-ORG-004 bestimmen die Verwendung.

## Vorgang, Reparatur und Kosten

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Vorgang | P: Vorgangsreferenz, Standort, Themenbereich, aktueller Verantwortlicher, Beschreibung, aktueller Status (sieben Werte gemäß GR-REP-016), Anlagezeitpunkt; B: Ausgangsstatus der aktuellen Stornierung und Stornierungsereignis; abgeleitet: zulässige Wiederöffnungsziele, Kosten, Vorgangsfreigabe, Ausgangswert, Mehrkosten, Kostenabweichung, letzte Änderung, nächste Aktion und Zuständigkeit | Genau 1 Standort, Themenbereich und Verantwortlicher; 0..n Schritte, Anfragen, Entscheidungen, Quellenbezüge und Nachrichten |
| Reparaturschritt | P: Schrittreferenz, Vorgang, Reihenfolge, Leistungsbeschreibung; O: Bezug auf vorherigen Schritt, Ergebnis/Feststellung und Zeitpunkt; B: Grund bei negativem Ergebnis, prüfende Person/Rolle, Rückkehrereignis nur bei tatsächlichem Wechsel zu Angebote offen, ausgewähltes Angebot mit Auswahlzeitpunkt/-person/-rolle und deckendem Freigabebezug | Genau 1 Vorgang; 0..n Angebote; 0..1 Auftrag **oder** 0..1 Direktreparatur; höchstens 1 verbindliche Angebotsauswahl; neuer Nachbesserungsschritt direkt aus Ergebnis prüfen oder über begründete Rückkehr nach Angebote offen |
| Angebot | P: Angebotsreferenz, Schritt, Anbieterbezeichnung, Anbieter-Mailadresse, Leistungsumfang, Bruttobetrag EUR, externer Eingangsweg und Eingangszeitpunkt, Erfassungszeitpunkt, Bewertung; B: Ablehnungsbegründung bei Ablehnung; O: Beleg | Genau 1 Schritt; Auswahl referenziert dieses Angebot; eine Vormerkung in einer Freigabeanfrage ist noch keine Auswahl; verspätet aus Eingang und Auftragserteilung ableitbar |
| Auftrag | P: Auftragsreferenz, Schritt, Leistungsumfang, Bruttobetrag EUR, tatsächlicher Erteilungszeitpunkt, bestätigende Person/Rolle, Erteilungsart und Nachweis, Freigabebezug; O: Angebotsbezug; B: Durchführungs- oder Beendigungszeitpunkt/-nachweis | Genau 1 Schritt; 0..n Termine; 0..1 erteilende ausgehende Nachricht; Kostenbeitrag und weitere Nachträge zuordenbar |
| Direktreparatur | P: Referenz, Schritt, Durchführung/Feststellung, Bruttokosten EUR, verantwortliche Person; B: belegbare Veranlassungszeit, Veranlasser, damaliger Freigabebezug; P: Kenntnisstand zu nicht belegbaren Angaben | Genau 1 Schritt, kein Auftrag; Kostenbeitrag und Quellenbelege; Durchführung kann bei fehlendem exaktem Zeitpunkt als belegter Zeitraum mit Unsicherheitsangabe dokumentiert werden |
| Kostenbeitrag | P: Referenz, Vorgang, Bezug auf Auftrag oder Direktreparatur, Art (ursprünglicher Beitrag / Zusatz), aktueller Bruttobetrag EUR, Leistungsbezug; B: fachlicher Wirkungszeitpunkt bzw. Unsicherheitsangabe; bei Aktualisierung: ersetzter Wert und Korrekturbezug | Genau 1 Kostenträger (Auftrag **oder** Direktreparatur); frühere Werte in Historie; keine zusätzliche Kostenkopie am Angebot oder an der Freigabe |
| Termin | P: Referenz, Auftrag, Datum und Uhrzeit; O: Hinweis; bei Änderung: alte/neue Werte und Änderungszeitpunkt über Historie | Genau 1 Auftrag; mehrere Terminversionen/-änderungen, aktuell gültiger Termin eindeutig erkennbar |

**Begründung:** Der Schritt trennt frühere Angebote von Folgeangeboten. Die feste Auswahl ist ein Attributbezug am Schritt mit eigenem Historienereignis und automatisch zugeordnetem Mailentwurf. Ihre Vornahme setzt den Vorgangsstatus auf Angebot ausgewählt; ein zusätzliches Objekt für diesen Status ist nicht nötig. Auswahl und Status müssen für den aktuellen Schritt konsistent sein. In Angebot ausgewählt gibt es für diese Auswahl noch keinen erteilten Auftrag und damit keinen neuen beauftragten Kostenbeitrag. Das für die Freigabe vorgemerkte Angebot ist davon getrennt an der Anfrage referenziert; ein zusätzliches Vormerkungsobjekt ist nicht nötig. Auftrag und Direktreparatur bleiben getrennt, damit eine nacherfasste Ausführung keinen erfundenen Auftrag erhält. Eine fachlich erfasste direkte Beauftragung hat dagegen einen echten Auftrag, auch ohne Angebot.

Der Kostenbeitrag ist ein ergänzendes fachliches Objekt, um ursprüngliche Beträge, Nachträge und Ersatzwerte ohne Doppelzählung zuzuordnen. Beträge an Angebot/Freigabe dienen Planung beziehungsweise Deckung, nicht als zusätzliche Summanden. Ein Ersatz ändert den vorhandenen Beitrag unter Erhalt der Historie; ein Zusatz erzeugt einen neuen Beitrag. Eine Gliederung von Leistungsumfängen ist nicht nötig (O-01): Der Leistungsumfang ist eine Beschreibung ohne eigene Freigabewirkung, da nach der Vorgangsfreigabe keine weitere Freigabe verlangt wird. Es gibt kein Rechnungs- oder Zahlungsobjekt (GR-REP-013).

**Vorgangskosten:**

- Bisheriger Kostenstand = Summe der aktuellen, nicht doppelt erfassten Beiträge bestehender Aufträge und Direktreparaturen. Bei beendeten Aufträgen werden dokumentierte Betragskorrekturen berücksichtigt, keine automatische Nullsetzung.
- Geplante Gesamtkosten für die nächste Beauftragung = bisheriger Kostenstand + noch nicht enthaltene neue Beiträge; ein eindeutig bestimmter Ersatz substituiert seinen bisherigen Beitrag.
- Mit Auftragserteilung wird der geplante Zusatz zu einem bestehenden Beitrag. Er wird dadurch kein zweites Mal addiert.
- Für die historische Prüfung gelten die zur damaligen Veranlassung gehörenden Beiträge, Wirkungszeitpunkte und Freigaben, nicht einfach die heute sichtbare Summe.
- Ausgangswert = ursprünglicher Betrag des ersten Kostenbeitrags des Vorgangs; Mehrkosten = bisheriger Kostenstand abzüglich Ausgangswert. Übersteigen die Mehrkosten 20 % des Ausgangswerts, liegt eine Kostenabweichung vor (GR-REP-024); sie ist eine Information und kein Freigabegrund.

Diese Ableitungen wenden GR-REP-010 bis GR-REP-013 sowie GR-REP-023 und GR-REP-024 an. Die Übersicht unterscheidet bisherigen Kostenstand, konkreten geplanten Gesamtstand und genehmigten Rahmen. Ein für die Anfrage vorgemerktes Angebot liefert bereits einen konkreten Planbetrag, ohne verbindliche Auswahl oder Kostenbeitrag zu sein. Andere Alternativen werden nicht addiert.

## Freigabe und historische Ausnahme

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Freigabeanfrage | P: Referenz, Vorgang, angefragter Gesamtkostenrahmen, Leistungsumfang, auslösende Person/Rolle und Zeitpunkt, Zustand (offen / entschieden); B: vorgemerktes Angebot und Schritt bei angebotsbezogener Anfrage; bei Rückzug (GR-REP-008) zusätzlich zurückgezogen mit Person/Zeitpunkt | Genau 1 Vorgang; 0..1 Entscheidung je Anfrage; Vormerkung trifft noch keine verbindliche Auswahl. Direkte Beauftragung benötigt kein künstliches Angebot |
| Freigabeentscheidung | P: Referenz, Vorgang, entscheidende Person, damalige Rolle, tatsächlicher Entscheidungszeitpunkt, Entscheidung (zugestimmt / abgelehnt), betrachteter Vorgangsgesamtbetrag und Leistungsbezug; B: genehmigter Gesamtkostenrahmen bei Zustimmung, Begründung bei Ablehnung; O: Quellenbeleg, Anfrage-, Angebots-/Schrittbezug | 0..1 Anfrage, da Verantwortlichenfreigabe mit Auswahl ohne Geschäftsführungsanfrage entsteht; 1 zustimmende Entscheidung kann mehrere passende Beauftragungen decken |
| Freigabeprüfung bei Veranlassung | P: Vorgang, Auftrag-/Direktreparaturbezug, historischer Gesamtkostenstand soweit belegbar, Kenntnisstand, Ergebnis (ausreichend / fehlend / ungeklärt / nicht erforderlich), Belege; B: Veranlassungszeit oder Unsicherheit, betrachtete Freigabe, Begründung | **Ableitbare dokumentierte Bewertung**, kein zusätzlicher Freigabeprozess; kann als Auswertung mit bewahrtem Historienereignis statt als eigenes dauerhaftes Objekt geführt werden |

Die Anfrage ist separat nötig: Ein wartender oder zurückgezogener Antrag ist keine Entscheidung. Auswahlereignis und Verantwortlichenfreigabe können denselben Zeitpunkt haben, bleiben aber getrennt erkennbar. Eine Geschäftsführungszustimmung entscheidet den beantragten Rahmen für das vorgemerkte Angebot; erst danach trifft der Verantwortliche die verbindliche Auswahl und referenziert die deckende Freigabe. Spätere Auswahlen desselben Vorgangs verweisen auf die Vorgangsfreigabe und erzeugen keine erfundene neue Geschäftsführungsentscheidung.

Eine Entscheidung gilt zur Veranlassung nur als vorher vorhanden, wenn ihr tatsächlicher Zeitpunkt und der passende Umfang belegt sind. Eine spät importierte, authentische frühere Zustimmung ist von einer erst später erteilten Zustimmung unterscheidbar. Fehlende Zeitauflösung oder widersprüchliche Belege führen zu ungeklärt. Eine durch spätere neue Freigabe nicht heilbare Ausnahme bleibt erhalten; ein belegter Erfassungsfehler kann mit dokumentierter Korrektur berichtigt werden (GR-REP-021, GR-HIST-003).

**Vorgangsfreigabe und Kostenabweichung (abgeleitet):** Die erste verbindliche Auswahl beziehungsweise direkte Beauftragung eines Vorgangs, die ausreichend freigegeben ist, begründet die Vorgangsfreigabe: durch die gleichzeitige Verantwortlichenfreigabe bis 10.000 € oder durch die Geschäftsführungszustimmung darüber. Ab ihr entstehen für diesen Vorgang keine Freigabeanfragen und keine weiteren Freigabeentscheidungen mehr; weitere Auswahlen verweisen auf sie (GR-REP-023). Ausgangswert ist der ursprüngliche Betrag des ersten Kostenbeitrags des Vorgangs, Mehrkosten sind der aktuelle Kostenstand abzüglich Ausgangswert. Eine Kostenabweichung liegt vor, wenn die Mehrkosten 20 % des Ausgangswerts übersteigen (GR-REP-024). Alle drei Größen werden aus Kostenbeiträgen, Auswahlen und Freigabeentscheidungen berechnet und nicht gespeichert.

## Import, Kommunikation und Belege

| Objekt | Attribute und Pflichtangaben | Beziehungen |
| --- | --- | --- |
| Importlauf | P: Referenz, Kanal (Excel / Mail), Startzeitpunkt, auslösende Person, Bearbeitungsstand; B: Abschlusszeitpunkt | 0..n eingelesene Quellen und Vorschläge; eine bekannte Quelle kann in mehreren Läufen erkannt werden |
| Quelle | P: Quellenreferenz, Art, Originalinhalt/-beleg, Quellenkennung soweit vorhanden, Erfassungszeitpunkt; O: Absender, Originaldatum, Dateiname | 1..n Meldungen; 0..n Importläufe; eine Originalquelle wird bei Wiederholung wiedererkannt |
| Meldung | P: Meldungsreferenz, Quelle, konkrete Fundstelle, originaler Ausschnitt/Inhalt; O: fachlicher Zeitpunkt mit Kenntnisstand, kanalübergreifender Dublettenbezug | Genau 1 Quelle; 0..n Vorschläge und getrennte Zielbezüge; mehrere Meldungen je Datei/Mail |
| Änderungsvorschlag | P: Referenz, Importlauf, Meldung, Art, betroffenes Feld/Objekt, alter und neuer Wert (bei Neuanlage alter Wert leer), Prüfhinweise, Auswahl zur Übernahme, Zustand; B: Zielvorgang/-schritt oder Zuordnungskandidaten, Korrekturen und bestätigende Person/Zeitpunkt; bei Neuanlage mit offener Zuständigkeit (Klärungsfall) bekannter Standort sowie Übernahme oder Übertragung mit Person, Rolle und Zeitpunkt (GR-ORG-005) | Zustand vorgeschlagen / übernommen / abgewählt / zurückgestellt (GR-INT-003); 0..1 eindeutig bestätigter Zielvorgang |
| Ausgehende Nachricht | P: Referenz, Vorgang, Empfänger, Betreff, Inhalt, Zustand (Entwurf / erfolgreich versandt / Fehler / Ergebnis unklar), Ersteller; B: bei automatischem Auftragsentwurf auslösende verbindliche Auswahl mit Angebots-/Schrittbezug, als vorbelegter Empfänger die Anbieter-Mailadresse des ausgewählten Angebots, Versandbestätigung durch Person/Zeitpunkt, Versuch und Ergebnis, Versandzeitpunkt/Nachweis; O: Auftragsbezug | Genau 1 Vorgang; 0..1 erteilter Auftrag. Pro verbindlicher Auswahl ein automatisch erzeugter Auftragsmailentwurf; beim Öffnen kein Duplikat. Erst erfolgreicher Versand erzeugt Auftrag und automatischen Statuswechsel |
| Historieneintrag | P: Referenz, Erfassungszeitpunkt, handelnde/übernehmende Person mit damaliger Rolle, Objekt/Feld, alter/neuer Wert, Quelle/Meldung oder manuelle Aktion, Ereignisart; B: abweichender fachlicher Ereigniszeitpunkt, Korrekturbezug; O: zusammengehöriger Aktionsbezug | Genau 1 betroffenes Objekt pro Eintrag; zusammengehörige Einträge gruppierbar; Belegbezug kann mehrere Meldungen umfassen |

**Quellenbezug als Beziehung:** Ein fachliches Objekt oder Ereignis kann 0..n Meldungsbelege haben; dieselbe Meldung kann mehrere fachliche Felder belegen. Manuelle Anlage/Änderung hat statt einer künstlichen Quelldatei einen manuellen Aktionsnachweis. Fundstellen sind beispielsweise Tabellenblatt und Zeile/Spalte oder Mailkennung und Absatz/Anhang. Anlagen sind Originalbelege an der Quelle, kein eigener Freigabenachweis ohne Inhaltsprüfung.

**Weitere Begründungen:** Bewertungen, Auswahl, Ergebnis und aktuelle Termine werden schlank als Attribute bzw. vorhandene Objekte geführt; ihre Änderungen erhalten Historieneinträge. Ein zusätzliches Ergebnis-, Nachbesserungs-, Ausnahmelisten- oder Rollenverwaltungsobjekt ist nicht nötig. Die Ausnahmeliste ist eine Sicht auf historische Prüfungen, kein Vorgangsstatus. Die konkreten Bedingungen stehen in GR-INT-001 bis GR-INT-008 und GR-HIST-001 bis GR-HIST-003.

## Beziehungen im Überblick

Das ER-Diagramm zeigt fachliche Hauptbeziehungen. Alternative Zuordnungen und abgeleitete Sichten werden in den Konsistenzregeln präzisiert.

```mermaid
erDiagram
    PERSON ||--o{ ZUSTAENDIGKEIT : hat
    STANDORT ||--o{ ZUSTAENDIGKEIT : betrifft
    THEMENBEREICH ||--o{ ZUSTAENDIGKEIT : betrifft
    PERSON ||--o{ VORGANG : verantwortet
    STANDORT ||--o{ VORGANG : hat
    THEMENBEREICH ||--o{ VORGANG : gliedert
    VORGANG ||--o{ REPARATURSCHRITT : umfasst
    REPARATURSCHRITT ||--o{ ANGEBOT : hat
    REPARATURSCHRITT o|--o| ANGEBOT : waehlt
    REPARATURSCHRITT ||--o| AUFTRAG : fuehrt_zu
    REPARATURSCHRITT ||--o| DIREKTREPARATUR : dokumentiert
    AUFTRAG ||--o{ KOSTENBEITRAG : traegt
    DIREKTREPARATUR ||--o{ KOSTENBEITRAG : traegt
    AUFTRAG ||--o{ TERMIN : hat
    VORGANG ||--o{ FREIGABEANFRAGE : hat
    VORGANG ||--o{ FREIGABEENTSCHEIDUNG : hat
    FREIGABEANFRAGE o|--o| FREIGABEENTSCHEIDUNG : beantwortet
    PERSON ||--o{ FREIGABEENTSCHEIDUNG : entscheidet
    FREIGABEENTSCHEIDUNG o|--o{ AUFTRAG : deckt
    IMPORTLAUF }o--o{ QUELLE : liest
    QUELLE ||--|{ MELDUNG : enthaelt
    IMPORTLAUF ||--o{ AENDERUNGSVORSCHLAG : erzeugt
    MELDUNG ||--o{ AENDERUNGSVORSCHLAG : begruendet
    VORGANG o|--o{ AENDERUNGSVORSCHLAG : ist_Ziel
    ANGEBOT o|--o{ FREIGABEANFRAGE : ist_vorgemerkt
    ANGEBOT o|--o{ NACHRICHT : erzeugt_bei_Auswahl
    VORGANG ||--o{ NACHRICHT : hat
    NACHRICHT o|--o| AUFTRAG : erteilt
    PERSON ||--o{ HISTORIENEINTRAG : handelt
    MELDUNG }o--o{ HISTORIENEINTRAG : belegt
```

Historieneinträge referenzieren zusätzlich genau ihr betroffenes fachliches Objekt; diese allgemeine Beziehung ist zur Lesbarkeit nicht für jedes Objekt einzeln gezeichnet. Rollenwerte, Umfangsbezüge, historische Freigabeprüfungen und andere abgeleitete Informationen stehen in den Attributtabellen.

## Konsistenzregeln und Kardinalitätspräzisierungen

| Bezug | Invariante / maßgebliche Geschäftsregel |
| --- | --- |
| Zuordnung | Genau eine aktuelle Verantwortlichkeit pro Vorgang, initial aus eindeutiger Kombination oder aus Übernahme beziehungsweise Übertragung eines Klärungsfalls. Ein Import darf kein zweites oder widersprüchliches Zuständigkeitsattribut erzeugen. GR-ORG-002, GR-ORG-005 |
| Klärungsfall | Ein Klärungsfall hat bekannten Standort, keinen Vorgang und keinen Status; eine Zuständigkeit entsteht nur durch Übernahme oder Übertragung. Quellen eines lesbaren Vorgangs, eines Klärungsfalls oder eines selbst gestarteten Importlaufs sind vollständig lesbar. GR-ORG-001, GR-ORG-005 |
| Status bei Anlage | Initial Offen; kein eigener Statuswert Neu. Bei gemeinsamer Anlage und Erfassung einer bereits durchgeführten Direktreparatur führt dieselbe Aktion unmittelbar zu Ergebnis prüfen. GR-REP-015, GR-REP-016 |
| Wiederöffnung | Je Stornierung bleiben Ausgangsstatus und Zeit/Person erhalten. Die aktive Zielauswahl wird bis dahin begrenzt, einschließlich Angebot ausgewählt zwischen Angebote offen und Beauftragt. Dieses Ziel benötigt die vorhandene gültige feste Auswahl. Wiederöffnung hat eigenen Historieneintrag und erzeugt weder neue Auswahl, doppelten Entwurf, Versand, Kostenkopie noch Auftragsreaktivierung. GR-REP-018, GR-REP-022, GR-HIST-002 |
| Schritt und Ausführung | Auftrag und Direktreparatur schließen sich im selben Schritt aus; mehrere Versuche erhalten getrennte Schritte. Über alle Schritte höchstens ein aktiver Auftrag. GR-REP-002, GR-REP-015 |
| Auswahl | Ausgewähltes Angebot gehört zum selben aktuellen Schritt und ist geeignet. Vormerkung an der Anfrage und feste Auswahl am Schritt sind verschieden; erforderliche Geschäftsführungsfreigabe liegt wie bisher vor der festen Auswahl; eine bestehende Vorgangsfreigabe deckt weitere Auswahlen. Diese sperrt ihren Bezug, setzt den Vorgangsstatus auf Angebot ausgewählt und erzeugt den bearbeitbaren Mailentwurf. Historische Auswahlen früherer Schritte bestimmen den aktuellen Status nicht. GR-REP-003–009, GR-REP-016, GR-REP-023, GR-INT-007 |
| Freigabe | Rolle zum Entscheidungszeitpunkt bleibt am Ereignis erhalten, nicht nur aktueller Personenwert. Die erste Beauftragung benötigt Freigabe nach GR-REP-005 beziehungsweise GR-REP-006; Rahmen und vorgemerktes Angebot müssen die Auswahl decken. Danach gilt die Vorgangsfreigabe für alle weiteren Beauftragungen. Eine ausstehende Anfrage ist keine Zustimmung. GR-ORG-003, GR-REP-012–014, GR-REP-023 |
| Kosten | Jeder Kostenbeitrag hat genau einen Kostenträger, nie Auftrag und Direktreparatur zugleich. Auftrag-/Direktreparaturgesamtbetrag und dessen Beiträge müssen übereinstimmen. Angebot, Anfrage, Freigabe und Rechnung erzeugen keine zusätzlichen Kostenkopien. GR-REP-010–013 |
| Kostenabweichung | Ausgangswert und Mehrkosten werden aus Kostenbeiträgen berechnet; ein Eintrag entsteht nur bei Mehrkosten über 20 % des Ausgangswerts und erzeugt weder Freigabeaufgabe noch Sperre. GR-REP-024 |
| Historische Prüfung | Fachzeitpunkte, damalige Kosten, Umfang und vorherige Freigabebelege bleiben rekonstruierbar. Bei ungesicherter Grundlage Prüfung ungeklärt. Spätere Freigabe löscht keinen belegten Verstoß. GR-REP-021 |
| Termine | Ein Auftrag besitzt höchstens einen aktuell geltenden Reparaturtermin in diesem Prototypmodell; ältere Versionen bleiben nachvollziehbar. Die Übersicht zeigt den Termin des aktuellen Auftrags, sonst „kein aktueller Auftrag/Termin“. Historische Termine stehen im Detail. GR-REP-020; konkrete Darstellung mit O-04 bestätigt |
| Belege | Jede übernommene Änderung verweist auf ihre Meldungsfundstelle oder manuelle Aktion. Entscheidung aus einer Quelle benötigt zusätzlich verifizierte berechtigte Person und tatsächlichen Zeitpunkt. GR-INT-004, GR-HIST-001–002 |
| Import | Nur ausgewählte gültige Vorschläge werden übernommen. Zurückgestellte bleiben erhalten; Dubletten erzeugen keinen zweiten Kostenbeitrag oder identischen fachlichen Historieneintrag. GR-INT-002–005 |
| Mail | Automatischer Entwurf verweist auf dieselbe feste Auswahl, dasselbe Angebot und denselben Schritt wie der spätere Auftrag. Während Entwurf, Versandfehler oder unklarem Resultat bleibt Angebot ausgewählt erhalten. Erfolgreicher Auftragsmailversand erzeugt Erteilung und Beauftragt automatisch. Finanzielle Zustimmung allein belegt keinen Auftrag. Redaktionelle Änderungen ersetzen nicht die freigegebene Leistung. GR-INT-007, GR-INT-008 |
| Korrektur | Korrekturen verweisen auf den früheren Eintrag und lassen Originalquelle sowie alte Werte erkennen. Ein bestätigter aktueller Status wird nicht durch verspäteten Import überschrieben; eine berechtigte Wiederöffnung aus Storniert ist ein eigenes Ereignis. GR-HIST-003, GR-INT-005, GR-REP-022 |
