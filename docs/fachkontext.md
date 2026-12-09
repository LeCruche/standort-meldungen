# Fachkontext

## Ziel und fachliche Grenze

Reparaturinformationen mehrerer Standorte werden heute über persönliche Meldungen, Excel-Listen und E-Mail verteilt. Der Prototyp bündelt sie in Vorgängen. Er macht den nächsten Handlungsbedarf, Kosten, Termine und Freigaben sichtbar und bewahrt den ursprünglichen Informationskontext.

**Leitlinie:** Die Plattform dient der Struktur und Dokumentation, nicht als zusätzliches Werkzeug. Sie bereitet Mails vor, versendet sie und ordnet Antworten zu, statt eigene Eingabemasken für Vorgänge außerhalb der Plattform zu verlangen. Manuelle Eingaben gibt es nur für Informationen, die auf anderem Weg eingelangt sind.

Die Geschäftsregeln in [geschaeftsregeln.md](geschaeftsregeln.md) definieren das Verhalten zentral. Dieses Dokument erläutert Begriffe und Zuständigkeiten. Sämtliche Namen, Standorte, Firmen, Kennungen und Geschäftsfälle in der Dokumentation sind **Demodaten**, keine realen Organisationsdaten.

## Rollen und Zuständigkeiten

| Rolle | Fachliche Aufgabe | Sicht und Aktionen |
| --- | --- | --- |
| Geschäftsführung | Standortübergreifende Steuerung und finanzielle Entscheidung | Alle Vorgänge lesen und filtern; ausschließlich Freigaben bearbeiten und Klärungsfälle Verantwortlichen übertragen, keine operativen Vorgangsänderungen und keine Importe |
| Verantwortliche | Operative Reparatursteuerung | Ausschließlich eigene Zuständigkeiten lesen und bearbeiten: Vorgänge erfassen und aus Excel übernehmen, Anfragemails an Anbieter senden, Angebote aus dem Postfach übernehmen oder manuell anlegen, bewerten und auswählen, Direktreparaturen beauftragen, Termine pflegen, Ergebnis prüfen, abschließen, stornierte eigene Vorgänge wiederöffnen sowie Klärungsfälle ihres Standorts zu sich nehmen |

Die Demonutzer-Auswahl simuliert die handelnde Person und Rolle; sie ist kein produktives Anmeldekonzept. Auch Detailansicht, Quellen, Historie, Importübernahme und Export beachten diese Rechte. Verantwortliche dürfen keine fremden Zuständigkeiten lesen oder bearbeiten. Die Geschäftsführung darf keine Vorgänge, Angebote, Termine oder Mailentwürfe operativ bearbeiten; ihre einzige weitere Handlung ist die Übertragung von Klärungsfällen. Quellen sind über eigene Vorgänge, Klärungsfälle, selbst gestartete Importe und nicht zugeordnete Postfachmails erreichbar und dann vollständig lesbar. Mailabsender und ausführende Dienstleister sind keine zusätzlichen Anwendungsrollen. Maßgeblich sind GR-ORG-001 bis GR-ORG-005.

### Zuständigkeitsmatrix – Demodaten

| Standort | Haustechnik | IT | Betriebsausstattung |
| --- | --- | --- | --- |
| Nord | Anna Berger | David Kern | Lea Wolf |
| Süd | Markus Leitner | David Kern | Eva Gruber |
| West | Anna Berger | Nora Weiss | Eva Gruber |

Für Geschäftsführungsentscheidungen wird die fiktive Person **Clara Fink** verwendet. Die Matrix bildet die vordefinierten Zuständigkeiten ab; die Zuordnungsregel steht in GR-ORG-002. Standort, Themenbereich, Personen und Zuordnungen werden vorgegeben und nicht über eine Verwaltungsoberfläche gepflegt. Fehlt in einer Excel-Zeile der Themenbereich, entsteht ein Klärungsfall (GR-ORG-005).

## Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Reparaturvorgang | Gesamter Reparaturbedarf an einem Standort in einem Themenbereich, einschließlich aufeinanderfolgender Versuche und Gesamtkosten |
| Reparaturschritt | Abgrenzbarer Versuch innerhalb des Vorgangs; verknüpft angefragte Anbieter, Angebote, Direktreparatur und Auftrag |
| Angebote einholen | Weg 1 zur Reparatur und gleichnamiger Status: Anfragemails senden, Angebote eingehen lassen, bewerten und eines auswählen |
| Anfragemail | Aus der Plattform versendete Mail an einen Anbieter mit der Bitte um ein Angebot; Betreff mit Vorgangsreferenz. Antworten darauf werden im Postfach automatisch zugeordnet |
| Angefragter Anbieter | Empfänger einer erfolgreich versendeten Anfragemail oder Anbieter aus einer importierten Excel-Zeile; dient der Zuordnung eingehender Angebotsmails |
| Angebot | Fachlich zu bewertender Leistungsvorschlag mit Bruttobetrag und Eingangszeitpunkt für einen bestimmten Schritt; kommt aus dem Postfach oder wird manuell angelegt |
| Postfach | Im Prototyp simulierter Mailabruf mit Demomails; ersetzt die spätere Schnittstelle für eingehende Angebotsmails |
| Angebotsauswahl | Verbindliche Entscheidung des Verantwortlichen für ein geeignetes Angebot nach ausreichender Freigabe beziehungsweise mit gleichzeitiger eigener Freigabe; setzt den Status auf Angebot ausgewählt und erzeugt automatisch einen Auftragsmailentwurf |
| Angebotsvormerkung | Benennung eines geeigneten Angebots als Grundlage einer Geschäftsführungsanfrage; noch keine verbindliche Auswahl, kein Auftrag und keine Auftragsmail |
| Direktreparatur | Weg 2 zur Reparatur: Beauftragung ohne Angebot mit Anbieter, Mailadresse, Umfang und Betrag, per Auftragsmail oder als bereits extern erteilt; an dieselben Freigaberegeln gebunden |
| Finanzielle Freigabe | Entscheidung über einen Gesamtkostenrahmen und Leistungsumfang; eigenständiges Ereignis, kein Auftragsnachweis |
| Auftragserteilung | Tatsächliche Beauftragung zu einem fachlichen Zeitpunkt; per erfolgreichem Auftragsmailversand oder außerhalb der Anwendung mit Nachweis |
| Bestandsauftrag | Aus einer Excel-Vorgangsliste übernommener Auftrag eines Vorgangs ab Status Beauftragt; Betrag nur, soweit in der Liste angegeben |
| Nachbesserung | Neuer Reparaturschritt nach erfolglosem Ergebnis, über Angebote einholen oder Direktreparatur; kann kostenfrei sein |
| Geplante Vorgangsgesamtkosten | Bisherige Auftragskosten zuzüglich des konkret betrachteten neuen Betrags, ohne alternative Angebote zu addieren |
| Vorgangsfreigabe | Erste ausreichende Freigabe einer Beauftragung des Vorgangs (Verantwortlichenfreigabe bis 10.000 € brutto, darüber Geschäftsführungszustimmung); ab ihr braucht der Vorgang keine weitere Freigabe |
| Kostenabweichung | Mehrkosten (aktuelle Vorgangsgesamtkosten abzüglich Ausgangswert) über 20 % des Ausgangswerts; erscheint als Information in einer Liste der Geschäftsführung, ohne Freigabepflicht |
| Klärungsfall | Excel-Zeile mit bekanntem Standort, aber ohne Themenbereich; kein Vorgang, für alle sichtbar, bis eine Verantwortliche des Standorts sie übernimmt oder die Geschäftsführung sie überträgt |
| Aktiver Vorgang / Auftrag | Vorgang in Neu, Angebote einholen, Angebot ausgewählt, Beauftragt oder Ergebnis prüfen / erteilter, noch nicht durchgeführter oder dokumentiert beendeter Auftrag |
| Wiederöffnung | Rückkehr eines stornierten Vorgangs in einen zulässigen aktiven Status; Obergrenze ist der Status unmittelbar vor der jeweiligen Stornierung |

„Freigabe offen“, „Terminiert“ und „Nachbesserung“ sind keine zusätzlichen Vorgangsstatus. Die Definitionen und Übergänge stehen im [Statusmodell](statusmodell.md).

## Durchgängiger Geschäftsfall – Demodaten

1. Eine Mitarbeiterin meldet einen defekten Lüftungsmotor in Nord. Der Vorgang `D-NORD-01` wird mit Themenbereich Haustechnik angelegt; Anna Berger wird zugeordnet. Der Status ist Neu.
2. Anna entscheidet sich, Angebote einzuholen, und sendet aus der Plattform je eine Anfragemail an Demo Klima GmbH und Demo Service GmbH. Mit dem ersten erfolgreichen Versand wird der Status Angebote einholen. Beide Anbieter antworten per Mail; die Antworten erscheinen im Postfach und sind über den Bezug auf die Anfragemail dem Vorgang und Schritt 1 zugeordnet. Anna übernimmt sie, bewertet beide als geeignet und wählt das Angebot von Demo Klima über 8.000 € brutto wegen des passenden Leistungsumfangs aus. Die Auswahl enthält Annas Freigabe, die zur Vorgangsfreigabe wird, setzt den Status auf Angebot ausgewählt und erzeugt automatisch einen Auftragsmailentwurf.
3. Anna prüft und bearbeitet bei Bedarf Empfänger, Betreff und Inhalt und bestätigt das Absenden. Bei erfolgreichem Versand dokumentiert die Anwendung die Auftragserteilung und setzt den Status automatisch auf Beauftragt. Ein Termin wird am Auftrag hinterlegt. Ein Versandfehler führt nicht zu einem Auftrag.
4. Anna meldet die Durchführung. Der Vorgang wechselt zu Ergebnis prüfen. Anna bewertet das Ergebnis negativ und dokumentiert den Grund „Störung besteht nach Austausch weiter“. Sie kann jetzt neue Angebote einholen oder eine Direktreparatur beauftragen. Sie kehrt zu Angebote einholen zurück; dafür entsteht Schritt 2.
5. Demo Klima schickt ein Folgeangebot über 2.500 €. Anna übernimmt es aus dem Postfach und bewertet es als geeignet. Die Gesamtkosten betragen mit dem ersten Auftrag 10.500 €. Da der Vorgang durch Annas Freigabe bei der ersten Auswahl bereits eine Vorgangsfreigabe hat, ist keine Geschäftsführungsfreigabe nötig. Die Mehrkosten von 2.500 € liegen mit 31,25 % über 20 % des Ausgangswerts von 8.000 €; der Vorgang erscheint deshalb in der Kostenabweichungsliste der Geschäftsführung, die damit informiert ist, aber nichts freigeben muss.
6. Anna wählt das Folgeangebot fest aus; die Auswahl verweist auf die bestehende Vorgangsfreigabe. Der Status wechselt zu Angebot ausgewählt; automatisch entsteht wieder ein bearbeitbarer Auftragsmailentwurf. Erfolgreicher Versand setzt Beauftragt. Nach Durchführung prüft Anna das Ergebnis und bestätigt den Erfolg; der Vorgang wird Abgeschlossen.
7. Beide Schritte, Angebote mit ihren Originalmails, Entscheidungen, Auftragserteilungen, Kosten und Termine bleiben nachvollziehbar. Die Rechnungsbeträge entsprechen im Prototyp den Auftragssummen.

Ein später eingehendes weiteres Angebot zu Schritt 1 wird diesem Schritt zugeordnet, bleibt Ungeprüft und beeinflusst die Auswahl für Schritt 2 nicht.

## Abgrenzung

**Festgelegt:** Keine Stammdatenverwaltung, Vertretungs- oder Eilfreigabelogik, zusätzliche Freigabestufe, verpflichtende Beendigung einer Angebotsrunde, automatische Angebotsauswahl, separate Rechnungsprüfung oder Zahlung. Höchstens ein gleichzeitig aktiver Auftrag je Vorgang. Die finanzielle Freigabe wird je Vorgang einmal erteilt (Vorgangsfreigabe, GR-REP-023); spätere Mehrkosten werden nicht erneut freigegeben, sondern über die Kostenabweichungsliste ab 20 % sichtbar (GR-REP-024). Mit U-01 außerdem: keine Nacherfassung bereits durchgeführter Reparaturen ohne Auftrag, keine historische Freigabeprüfung und Ausnahmeliste, keine Kostenkorrekturen, kein unklares Versandergebnis, kein Excel-Import von Angeboten, Kosten, Terminen oder Entscheidungen und keine Korrekturfunktion für Importe.

## Offene Fachentscheidungen

| ID | Entscheidung | Bedeutung und bis dahin geltende Grenze |
| --- | --- | --- |
| O-05 | Welcher produktive Mailanbieter beziehungsweise welche Mailschnittstelle wird später genutzt und welche Nachweise liefert sie für Erfolg und Fehler? | Für den Prototyp sind simulierter Versand und ein simuliertes Postfach festgelegt. Die Entscheidung wird erst für einen produktiven Betrieb benötigt. |

## Geklärte Fachentscheidungen

- **O-01 – geklärt:** Die Freigabe gilt je Vorgang. Ist die erste Beauftragung ausreichend freigegeben, brauchen Folgereparaturen keine erneute Freigabe. Die Geschäftsführung sieht Mehrkosten über 20 % des Ausgangswerts in einer Liste (GR-REP-023, GR-REP-024).
- **O-02 – geklärt:** Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alles und bearbeitet ausschließlich Freigaben sowie die Übertragung von Klärungsfällen (GR-ORG-001, GR-ORG-005).
- **O-03 – geklärt:** Abgeschlossen ist endgültig; erneuter Bedarf wird als neuer Vorgang erfasst. Stornierte eigene Vorgänge können wieder geöffnet werden; Ziel ist höchstens der Status unmittelbar vor der betreffenden Stornierung (GR-REP-018, GR-REP-022).
- **O-04 – geklärt:** Rückzug einer Anfrage vor Vormerkungswechsel, Rückstellung unklarer Importzeilen und die schlanke Objektstruktur gelten als festgelegt.
- **O-05 – für den Prototyp geklärt:** Mailversand und Mailabruf werden simuliert. Ein produktiver Anbieter bleibt offen (siehe oben).
- **U-02 – Angebotsanfrage per Mail (08.12.2026):** Angebote werden über Anfragemails aus der Plattform eingeholt, je Anbieter eine Mail; Antworten werden über den Mailbezug zugeordnet. Eine eigene Eingabe angefragter Anbieter gibt es nicht. Der Vorgang wechselt mit dem ersten erfolgreichen Versand einer Anfragemail oder dem ersten Angebot zu Angebote einholen. Leitlinie: Struktur und Dokumentation statt zusätzliches Werkzeug.
- **U-01 – Umfangsentscheidung vom 08.12.2026:**
  - Status heißen Neu (früher Offen) und Angebote einholen (früher Angebote offen); die übrigen Status bleiben.
  - Es gibt zwei Wege zur Reparatur: Angebote einholen und eines auswählen, oder ohne Angebot eine Direktreparatur beauftragen. Nach negativem Ergebnis stehen dieselben zwei Wege in einem neuen Schritt offen. Der direkte Weg von Ergebnis prüfen zur Auswahl eines Folgeangebots entfällt.
  - Direktreparatur bezeichnet jetzt die Beauftragung ohne Angebot, per Auftragsmail oder als bereits extern erteilt. Die Nacherfassung bereits durchgeführter Reparaturen mit historischer Freigabeprüfung und Ausnahmeliste entfällt.
  - Angebote kommen per Mail über ein simuliertes Postfach (später über eine Schnittstelle) oder werden manuell angelegt. Der Eingangszeitpunkt bleibt Pflicht.
  - Der Excel-Import übernimmt Vorgangslisten mit Standort, Themenbereich, Status, Anbieter, Anbieter-Mailadresse und Beschreibung, alle Status außer Angebot ausgewählt. Klärungsfälle bleiben für Zeilen ohne Themenbereich.
  - Kostenkorrekturen entfallen; Kosten sind die Summe der Auftragsbeträge.
  - Der Mailversand kennt nur Erfolg und Fehler.
  - Rückzug der Freigabeanfrage, Wiederöffnung, Termine, Kostenabweichungsliste und Klärungsfälle bleiben.
- **Zuständigkeit offen:** Bei einer Excel-Zeile ohne Themenbereich entsteht ein für alle sichtbarer Klärungsfall; eine Verantwortliche des Standorts übernimmt ihn, oder die Geschäftsführung überträgt ihn (GR-ORG-005).
- **Quellen:** Zu einem lesbaren Vorgang, einem Klärungsfall, einem selbst gestarteten Import oder einer nicht zugeordneten Postfachmail gehörende Quellen sind vollständig lesbar (GR-ORG-001).
- **Anbieter-Mailadresse:** Jedes Angebot und jede Direktreparatur speichert die Mailadresse des Anbieters; die Auftragsmail verwendet sie als Empfänger (GR-REP-009, GR-REP-015, GR-INT-007).
