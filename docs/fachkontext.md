# Fachkontext

## Ziel und fachliche Grenze

Reparaturinformationen mehrerer Standorte werden heute über persönliche Meldungen, Excel und E-Mail verteilt. Der Prototyp bündelt sie in Vorgängen. Er macht den nächsten Handlungsbedarf, Kosten, Termine und Freigaben sichtbar und bewahrt den ursprünglichen Informationskontext.

Die Geschäftsregeln in [geschaeftsregeln.md](geschaeftsregeln.md) definieren das Verhalten zentral. Dieses Dokument erläutert Begriffe und Zuständigkeiten. Sämtliche Namen, Standorte, Firmen, Kennungen und Geschäftsfälle in der Dokumentation sind **Demodaten**, keine realen Organisationsdaten.

## Rollen und Zuständigkeiten

| Rolle | Fachliche Aufgabe | Sicht und Aktionen |
| --- | --- | --- |
| Geschäftsführung | Standortübergreifende Steuerung und finanzielle Entscheidung | Alle Vorgänge lesen und filtern; ausschließlich Freigaben bearbeiten, keine operativen Vorgangsänderungen |
| Verantwortliche | Operative Reparatursteuerung | Ausschließlich eigene Zuständigkeiten lesen und bearbeiten: Vorgänge erfassen, Angebote bewerten und auswählen, beauftragen, Termine pflegen, Ergebnis prüfen, abschließen sowie stornierte eigene Vorgänge wiederöffnen |

Die Demonutzer-Auswahl simuliert die handelnde Person und Rolle; sie ist kein produktives Anmeldekonzept. Auch Detailansicht, Quellen, Historie, Importübernahme und Export beachten diese Rechte. Verantwortliche dürfen keine fremden Zuständigkeiten lesen oder bearbeiten. Die Geschäftsführung darf keine Vorgänge, Angebote, Termine oder Mailentwürfe operativ bearbeiten. Mailabsender und ausführende Dienstleister sind keine zusätzlichen Anwendungsrollen. Maßgeblich sind GR-ORG-001 bis GR-ORG-004; O-02 ist geklärt.

### Zuständigkeitsmatrix – Demodaten

| Standort | Haustechnik | IT | Betriebsausstattung |
| --- | --- | --- | --- |
| Nord | Anna Berger | David Kern | Lea Wolf |
| Süd | Markus Leitner | David Kern | Eva Gruber |
| West | Anna Berger | Nora Weiss | Eva Gruber |

Für Geschäftsführungsentscheidungen wird die fiktive Person **Clara Fink** verwendet. Die Matrix bildet die vordefinierten Zuständigkeiten ab; die Zuordnungsregel steht in GR-ORG-002. Standort, Themenbereich, Personen und Zuordnungen werden vorgegeben und nicht über eine Verwaltungsoberfläche gepflegt.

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
| Quelle / Meldung | Originaldatei oder Mail / einzeln zuordenbare Information darin; eine Quelle kann mehrere Meldungen enthalten |
| Importvorschlag | Noch nicht übernommene fachliche Änderung, die Prüfung, Korrektur und Bestätigung benötigt |
| Aktiver Vorgang / Auftrag | Vorgang in Offen, Angebote offen, Angebot ausgewählt, Beauftragt oder Ergebnis prüfen / erteilter, noch nicht durchgeführter oder dokumentiert beendeter Auftrag |
| Wiederöffnung | Rückkehr eines stornierten Vorgangs in einen zulässigen aktiven Status; Obergrenze ist der Status unmittelbar vor der jeweiligen Stornierung |

„Freigabe offen“, „Terminiert“ und „Nachbesserung“ sind keine zusätzlichen Vorgangsstatus. Die vollständigen Definitionen und Übergänge stehen im [Statusmodell](statusmodell.md).

## Durchgängiger Geschäftsfall – Demodaten

1. Eine Mitarbeiterin meldet einen defekten Lüftungsmotor in Nord. Der Vorgang `D-NORD-01` wird manuell mit Themenbereich Haustechnik angelegt; Anna Berger wird zugeordnet. Der Status ist Offen.
2. Anna erfasst zwei extern eingeholte Angebote für Schritt 1. Der Status wird Angebote offen. Sie bewertet beide als geeignet und wählt das Angebot von Demo Klima GmbH über 8.000 € brutto wegen des passenden Leistungsumfangs aus. Die Auswahl enthält Annas Freigabe, setzt den Status auf Angebot ausgewählt und erzeugt automatisch einen Auftragsmailentwurf.
3. Anna prüft und bearbeitet bei Bedarf Empfänger, Betreff und Inhalt des Entwurfs und bestätigt das Absenden. Bei erfolgreichem Versand dokumentiert die Anwendung die Auftragserteilung und setzt den Status automatisch auf Beauftragt; eine zusätzliche manuelle Statusaktion ist nicht nötig. Ein Termin wird am Auftrag hinterlegt. Fehler oder unklarer Versand führen nicht zu einem bestätigten Auftrag.
4. Die Durchführung wird gemeldet. Der Vorgang wechselt zu Ergebnis prüfen. Anna bewertet das Ergebnis negativ und dokumentiert den Grund „Störung besteht nach Austausch weiter“. Sie kann jetzt entweder begründet zu Angebote offen zurückkehren oder direkt ein vorliegendes Folgeangebot für Schritt 2 bearbeiten und auswählen. Im hier beschriebenen Fall nutzt sie den direkten Weg und bleibt zunächst in Ergebnis prüfen.
5. Das Folgeangebot kommt außerhalb der Plattform zustande, beispielsweise per E-Mail direkt an Anna. Anna erfasst das Angebot manuell mit Beleg oder bestätigt einen geprüften Mailimport. Die zusätzlichen Kosten von 2.500 € ergeben mit dem ersten Auftrag geplante Gesamtkosten von 10.500 €. Anna merkt das geeignete Angebot für die Freigabeanfrage vor; es ist noch nicht verbindlich ausgewählt. Clara genehmigt den Vorgangsgesamtkostenrahmen von 10.500 € und den passenden Leistungsumfang. Bis zur festen Auswahl bleibt der Status Ergebnis prüfen; ein Wechsel zu Angebote offen ist für diesen Weg nicht erforderlich.
6. Nach der Genehmigung wählt Anna das Folgeangebot fest für Schritt 2 aus. Der Status wechselt zu Angebot ausgewählt; automatisch entsteht wieder ein bearbeitbarer Auftragsmailentwurf. Anna prüft ihn und sendet ihn ab; erfolgreicher Versand setzt den Status von Angebot ausgewählt auf Beauftragt. Nach Durchführung prüft Anna das Ergebnis und bestätigt den Erfolg; der Vorgang wird Abgeschlossen.
7. Beide Schritte, Angebote, Entscheidungen, Auftragserteilungen, Kosten und Termine bleiben nachvollziehbar. Die Rechnungsbeträge entsprechen im Prototyp den Auftragssummen.

Ein ergänzender Import eines alten Angebots zu Schritt 1 wird diesem Schritt zugeordnet und beeinflusst die Auswahl für Schritt 2 nicht. Eine belegte fehlende vorherige Freigabe wäre unabhängig vom Abschluss weiterhin für die Geschäftsführung auswertbar.

## Abgrenzung und Vorschläge

**Festgelegt:** Keine Stammdatenverwaltung, Vertretungs- oder Eilfreigabelogik, zusätzliche Freigabestufe, verpflichtende Beendigung einer Angebotsrunde, automatische Angebotsauswahl, nachträgliche Direktreparaturfreigabe, separate Rechnungsprüfung oder Zahlung. Höchstens ein gleichzeitig aktiver Auftrag je Vorgang ist eine Umfangsfestlegung für den Prototyp.

**Modellierungsvorschläge:** Wechsel der Angebotsvormerkung während einer offenen Anfrage erst nach ausdrücklichem Zurückziehen (GR-REP-008); teilweise Importübernahme mit später bearbeitbaren Rückstellungen (GR-INT-003); konkretes Excel-Tabellenformat (GR-INT-001); schlanke Objekt- und Attributstruktur sowie Ableitung der nächsten Aktion. Sie sind in den betreffenden Dokumenten gekennzeichnet.

## Offene Fachentscheidungen, priorisiert

| ID | Entscheidung | Bedeutung und bis dahin geltende Grenze |
| --- | --- | --- |
| O-01 | Wie werden Leistungsumfänge für die Wiederverwendung einer Freigabe abgegrenzt und Betragsaktualisierungen fachlich von zusätzlichen Leistungen unterschieden? | Kern der Kosten- und Freigabeprüfung. Expliziten Umfang und Kostenbezug dokumentieren; keine automatische Gleichsetzung ähnlicher Texte. Beispiele eindeutiger Zusatzkosten bleiben umsetzbar. |
| O-03 | Was geschieht bei erneutem Bedarf nach erfolgreichem Abschluss? | Abgeschlossen bleibt Endzustand; Wiedereröffnung oder Verknüpfung mit einem neuen Vorgang ist dafür nicht festgelegt. Stornierung ist dagegen nach GR-REP-022 wiederöffnungsfähig und nicht mehr offen. |
| O-04 | Werden die ergänzenden Vorschläge zum Rückzug einer Anfrage vor Vormerkungswechsel, Teilimport, Excel-Format und fachlicher Modellstruktur übernommen? | Die bedingten Anforderungen/Szenarien kennzeichnen diese Punkte; daraus entstehen vor Bestätigung keine verbindlichen zusätzlichen Pflichten. |
| O-05 | Welcher Mailanbieter wird genutzt und welche Nachweise liefert er für Erfolg, Fehler oder unklaren Versand? | Anbieter und technische Anbindung bleiben offen. Bearbeitbare Entwürfe, ausdrückliche Versandbestätigung und fachlich eindeutige Versandresultate sind festgelegt. |

Unklare historische Zeitpunkte oder Freigaben sind dagegen ein regulärer fachlicher Zustand: Sie müssen sichtbar ungeklärt bleiben und dürfen nicht durch eine Annahme ersetzt werden (GR-REP-021).

## Geklärte Fachentscheidungen

- **O-02 – geklärt:** Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alles und bearbeitet ausschließlich Freigaben (GR-ORG-001).
- **O-03 – teilweise geklärt:** Stornierte eigene Vorgänge können wieder geöffnet werden. Es gilt Offen < Angebote offen < Angebot ausgewählt < Beauftragt < Ergebnis prüfen; Ziel ist höchstens der Status unmittelbar vor der betreffenden Stornierung. Beispiel: Aus Angebote offen storniert → Offen oder Angebote offen. Die Historie erhält beide Ereignisse; bei erneuter Stornierung gilt deren eigener Ausgangsstatus (GR-REP-022). Nur das Verhalten nach Abgeschlossen bleibt offen.
