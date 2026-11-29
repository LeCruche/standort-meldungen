# Fachkontext

## Ziel und fachliche Grenze

Reparaturinformationen mehrerer Standorte werden heute über persönliche Meldungen, Excel und E-Mail verteilt. Der Prototyp bündelt sie in Vorgängen. Er macht den nächsten Handlungsbedarf, Kosten, Termine und Freigaben sichtbar und bewahrt den ursprünglichen Informationskontext.

Die Geschäftsregeln in [geschaeftsregeln.md](geschaeftsregeln.md) definieren das Verhalten zentral. Dieses Dokument erläutert Begriffe und Zuständigkeiten. Sämtliche Namen, Standorte, Firmen, Kennungen und Geschäftsfälle in der Dokumentation sind **Demodaten**, keine realen Organisationsdaten.

## Rollen und Zuständigkeiten

| Rolle | Fachliche Aufgabe | Sicht und Aktionen |
| --- | --- | --- |
| Geschäftsführung | Standortübergreifende Steuerung und finanzielle Entscheidung | Alle Vorgänge lesen und filtern; ausschließlich Freigaben bearbeiten und Klärungsfälle Verantwortlichen übertragen, keine operativen Vorgangsänderungen |
| Verantwortliche | Operative Reparatursteuerung | Ausschließlich eigene Zuständigkeiten lesen und bearbeiten: Vorgänge erfassen, Angebote bewerten und auswählen, beauftragen, Termine pflegen, Ergebnis prüfen, abschließen, stornierte eigene Vorgänge wiederöffnen sowie Klärungsfälle ihres Standorts zu sich nehmen |

Die Demonutzer-Auswahl simuliert die handelnde Person und Rolle; sie ist kein produktives Anmeldekonzept. Auch Detailansicht, Quellen, Historie, Importübernahme und Export beachten diese Rechte. Verantwortliche dürfen keine fremden Zuständigkeiten lesen oder bearbeiten. Die Geschäftsführung darf keine Vorgänge, Angebote, Termine oder Mailentwürfe operativ bearbeiten; ihre einzige weitere Handlung ist die Übertragung von Klärungsfällen. Quellen sind über eigene Vorgänge, Klärungsfälle und selbst gestartete Importläufe erreichbar und dann vollständig lesbar. Mailabsender und ausführende Dienstleister sind keine zusätzlichen Anwendungsrollen. Maßgeblich sind GR-ORG-001 bis GR-ORG-005; O-02 ist geklärt.

### Zuständigkeitsmatrix – Demodaten

| Standort | Haustechnik | IT | Betriebsausstattung |
| --- | --- | --- | --- |
| Nord | Anna Berger | David Kern | Lea Wolf |
| Süd | Markus Leitner | David Kern | Eva Gruber |
| West | Anna Berger | Nora Weiss | Eva Gruber |

Für Geschäftsführungsentscheidungen wird die fiktive Person **Clara Fink** verwendet. Die Matrix bildet die vordefinierten Zuständigkeiten ab; die Zuordnungsregel steht in GR-ORG-002. Standort, Themenbereich, Personen und Zuordnungen werden vorgegeben und nicht über eine Verwaltungsoberfläche gepflegt. Ist bei einer importierten Meldung der Standort bekannt, der Themenbereich aber nicht erkennbar, entsteht ein Klärungsfall (GR-ORG-005).

## Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Reparaturvorgang | Gesamter Reparaturbedarf an einem Standort in einem Themenbereich, einschließlich aufeinanderfolgender Versuche und Gesamtkosten |
| Reparaturschritt | Abgrenzbarer Versuch oder Folgeumfang innerhalb des Vorgangs; verknüpft die zugehörigen Angebote und die Ausführung |
| Angebot | Fachlich zu bewertender Leistungsvorschlag mit Bruttobetrag für einen bestimmten Schritt |
| Angebotsauswahl | Verbindliche Entscheidung des Verantwortlichen für ein geeignetes Angebot nach ausreichender Freigabe beziehungsweise mit gleichzeitiger eigener Freigabe; setzt den Status auf Angebot ausgewählt und erzeugt automatisch einen Auftragsmailentwurf |
| Angebotsvormerkung | Benennung eines geeigneten Angebots als Grundlage einer Geschäftsführungsanfrage; noch keine verbindliche Auswahl, kein Auftrag und keine Auftragsmail |
| Finanzielle Freigabe | Entscheidung über einen Gesamtkostenrahmen und Leistungsumfang; eigenständiges Ereignis, kein Auftragsnachweis |
| Auftragserteilung / Veranlassung | Tatsächliche Beauftragung zu einem fachlichen Zeitpunkt; kann per erfolgreichem Mailversand oder außerhalb der Anwendung erfolgen |
| Direkte Beauftragung | Beauftragung ohne vorherige Angebotsrunde; vor Ausführung zu dokumentieren und an dieselben Freigaberegeln gebunden |
| Direktreparatur | Bereits ausgeführte Reparatur ohne zuvor im System erfassten Auftrag; wird ohne künstlichen Auftrag nacherfasst |
| Nachbesserung | Neuer Reparaturschritt nach erfolglosem Ergebnis; kann kostenfrei sein |
| Geplante Vorgangsgesamtkosten | Bisherige relevante Kosten zuzüglich konkret neu betrachteter Kosten, ohne alternative Angebote doppelt zu zählen |
| Freigabeausnahme | Historisch belegter Fall einer fehlenden erforderlichen Geschäftsführungsfreigabe bei Veranlassung |
| Vorgangsfreigabe | Erste ausreichende Freigabe einer Beauftragung des Vorgangs (Verantwortlichenfreigabe bis 10.000 € brutto, darüber Geschäftsführungszustimmung); ab ihr braucht der Vorgang keine weitere Freigabe |
| Kostenabweichung | Mehrkosten (aktuelle Vorgangsgesamtkosten abzüglich Ausgangswert) über 20 % des Ausgangswerts; erscheint als Information in einer Liste der Geschäftsführung, ohne Freigabepflicht |
| Klärungsfall | Importierte Meldung mit bekanntem Standort, aber nicht eindeutig bestimmbarer Zuständigkeit; kein Vorgang, für alle sichtbar, bis eine Verantwortliche des Standorts ihn übernimmt oder die Geschäftsführung ihn überträgt |
| Quelle / Meldung | Originaldatei oder Mail / einzeln zuordenbare Information darin; eine Quelle kann mehrere Meldungen enthalten |
| Importvorschlag | Noch nicht übernommene fachliche Änderung, die Prüfung, Korrektur und Bestätigung benötigt |
| Aktiver Vorgang / Auftrag | Vorgang in Offen, Angebote offen, Angebot ausgewählt, Beauftragt oder Ergebnis prüfen / erteilter, noch nicht durchgeführter oder dokumentiert beendeter Auftrag |
| Wiederöffnung | Rückkehr eines stornierten Vorgangs in einen zulässigen aktiven Status; Obergrenze ist der Status unmittelbar vor der jeweiligen Stornierung |

„Freigabe offen“, „Terminiert“ und „Nachbesserung“ sind keine zusätzlichen Vorgangsstatus. Die vollständigen Definitionen und Übergänge stehen im [Statusmodell](statusmodell.md).

## Durchgängiger Geschäftsfall – Demodaten

1. Eine Mitarbeiterin meldet einen defekten Lüftungsmotor in Nord. Der Vorgang `D-NORD-01` wird manuell mit Themenbereich Haustechnik angelegt; Anna Berger wird zugeordnet. Der Status ist Offen.
2. Anna erfasst zwei extern eingeholte Angebote für Schritt 1. Der Status wird Angebote offen. Sie bewertet beide als geeignet und wählt das Angebot von Demo Klima GmbH über 8.000 € brutto wegen des passenden Leistungsumfangs aus. Die Auswahl enthält Annas Freigabe, die zur Vorgangsfreigabe wird, setzt den Status auf Angebot ausgewählt und erzeugt automatisch einen Auftragsmailentwurf.
3. Anna prüft und bearbeitet bei Bedarf Empfänger, Betreff und Inhalt des Entwurfs und bestätigt das Absenden. Bei erfolgreichem Versand dokumentiert die Anwendung die Auftragserteilung und setzt den Status automatisch auf Beauftragt; eine zusätzliche manuelle Statusaktion ist nicht nötig. Ein Termin wird am Auftrag hinterlegt. Fehler oder unklarer Versand führen nicht zu einem bestätigten Auftrag.
4. Die Durchführung wird gemeldet. Der Vorgang wechselt zu Ergebnis prüfen. Anna bewertet das Ergebnis negativ und dokumentiert den Grund „Störung besteht nach Austausch weiter“. Sie kann jetzt entweder begründet zu Angebote offen zurückkehren oder direkt ein vorliegendes Folgeangebot für Schritt 2 bearbeiten und auswählen. Im hier beschriebenen Fall nutzt sie den direkten Weg und bleibt zunächst in Ergebnis prüfen.
5. Das Folgeangebot kommt außerhalb der Plattform zustande, beispielsweise per E-Mail direkt an Anna. Anna erfasst das Angebot manuell mit Beleg und der Mailadresse des Anbieters oder bestätigt einen geprüften Mailimport und bewertet es als geeignet. Die zusätzlichen Kosten von 2.500 € ergeben mit dem ersten Auftrag Gesamtkosten von 10.500 €. Da der Vorgang durch Annas Freigabe bei der ersten Auswahl bereits eine Vorgangsfreigabe hat, ist keine Geschäftsführungsfreigabe nötig. Die Mehrkosten von 2.500 € liegen mit 31,25 % über 20 % des Ausgangswerts von 8.000 €; der Vorgang erscheint deshalb in der Kostenabweichungsliste der Geschäftsführung, die damit informiert ist, aber nichts freigeben muss. Der Status bleibt bis zur festen Auswahl Ergebnis prüfen.
6. Anna wählt das Folgeangebot fest für Schritt 2 aus; die Auswahl verweist auf die bestehende Vorgangsfreigabe. Der Status wechselt zu Angebot ausgewählt; automatisch entsteht wieder ein bearbeitbarer Auftragsmailentwurf mit der Mailadresse des Anbieters als Empfänger. Anna prüft ihn und sendet ihn ab; erfolgreicher Versand setzt den Status von Angebot ausgewählt auf Beauftragt. Nach Durchführung prüft Anna das Ergebnis und bestätigt den Erfolg; der Vorgang wird Abgeschlossen.
7. Beide Schritte, Angebote, Entscheidungen, Auftragserteilungen, Kosten und Termine bleiben nachvollziehbar. Die Rechnungsbeträge entsprechen im Prototyp den Auftragssummen.

Ein ergänzender Import eines alten Angebots zu Schritt 1 wird diesem Schritt zugeordnet und beeinflusst die Auswahl für Schritt 2 nicht. Eine belegte fehlende vorherige Freigabe der ersten Beauftragung oder eine Kostenabweichung über 20 % bliebe unabhängig vom Abschluss für die Geschäftsführung auswertbar.

## Abgrenzung

**Festgelegt:** Keine Stammdatenverwaltung, Vertretungs- oder Eilfreigabelogik, zusätzliche Freigabestufe, verpflichtende Beendigung einer Angebotsrunde, automatische Angebotsauswahl, nachträgliche Direktreparaturfreigabe, separate Rechnungsprüfung oder Zahlung. Höchstens ein gleichzeitig aktiver Auftrag je Vorgang ist eine Umfangsfestlegung für den Prototyp. Die finanzielle Freigabe wird je Vorgang einmal erteilt (Vorgangsfreigabe, GR-REP-023); spätere Mehrkosten werden nicht erneut freigegeben, sondern über die Kostenabweichungsliste ab 20 % sichtbar (GR-REP-024). Der Rückzug einer Anfrage vor einem Vormerkungswechsel (GR-REP-008), die Rückstellung unklarer Importvorschläge (GR-INT-003), das Excel-Format (GR-INT-001) sowie die schlanke Objekt- und Attributstruktur und die Ableitung der nächsten Aktion sind mit O-04 bestätigt.

## Offene Fachentscheidungen

| ID | Entscheidung | Bedeutung und bis dahin geltende Grenze |
| --- | --- | --- |
| O-05 | Welcher produktive Mailanbieter wird später genutzt und welche Nachweise liefert er für Erfolg, Fehler oder unklaren Versand? | Für den Prototyp ist ein simulierter Mailversand festgelegt. Die Entscheidung wird erst für einen produktiven Betrieb benötigt. Bearbeitbare Entwürfe, ausdrückliche Versandbestätigung und fachlich eindeutige Versandresultate sind festgelegt. |

Unklare historische Zeitpunkte oder Freigaben sind dagegen ein regulärer fachlicher Zustand: Sie müssen sichtbar ungeklärt bleiben und dürfen nicht durch eine Annahme ersetzt werden (GR-REP-021).

## Geklärte Fachentscheidungen

- **O-01 – geklärt:** Die Freigabe gilt je Vorgang. Ist die erste Beauftragung ausreichend freigegeben, brauchen Folgereparaturen, Zusätze und Betragsänderungen keine erneute Freigabe. Die Geschäftsführung sieht Mehrkosten über 20 % des Ausgangswerts in einer Liste (GR-REP-023, GR-REP-024). Eine Abgrenzung von Leistungsumfängen für die Wiederverwendung einer Freigabe entfällt; Ersatz oder Zusatz wählt die verantwortliche Person ausdrücklich (GR-REP-011).
- **O-02 – geklärt:** Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alles und bearbeitet ausschließlich Freigaben sowie die Übertragung von Klärungsfällen (GR-ORG-001, GR-ORG-005).
- **O-03 – geklärt:** Abgeschlossen ist endgültig; erneuter Bedarf wird als neuer Vorgang erfasst. Stornierte eigene Vorgänge können wieder geöffnet werden. Es gilt Offen < Angebote offen < Angebot ausgewählt < Beauftragt < Ergebnis prüfen; Ziel ist höchstens der Status unmittelbar vor der betreffenden Stornierung. Beispiel: Aus Angebote offen storniert → Offen oder Angebote offen. Die Historie erhält beide Ereignisse; bei erneuter Stornierung gilt deren eigener Ausgangsstatus (GR-REP-018, GR-REP-022).
- **O-04 – geklärt:** Die ergänzenden Vorschläge zum Rückzug einer Anfrage vor Vormerkungswechsel, zur Teilübernahme mit Rückstellung, zum Excel-Format und zur fachlichen Modellstruktur sind übernommen und gelten als festgelegt.
- **O-05 – für den Prototyp geklärt:** Der Mailversand wird simuliert. Ein produktiver Mailanbieter bleibt als einzige offene Entscheidung (siehe oben).
- **Zuständigkeit offen:** Standort ist immer bekannt. Bei unklarem Themenbereich entsteht ein für alle sichtbarer Klärungsfall; eine Verantwortliche des Standorts übernimmt ihn, oder die Geschäftsführung überträgt ihn (GR-ORG-005).
- **Quellen:** Zu einem lesbaren Vorgang, einem Klärungsfall oder einem selbst gestarteten Importlauf gehörende Quellen sind vollständig lesbar. Die Rechtebeschränkung betrifft Vorgänge im System, nicht den Inhalt der Originalquellen (GR-ORG-001).
- **Anbieter-Mailadresse:** Jedes Angebot speichert die Mailadresse des Anbieters; die Auftragsmail verwendet sie als Empfänger (GR-REP-009, GR-INT-007).
