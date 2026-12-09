# Statusmodell

Dieses Modell wendet GR-REP-014 bis GR-REP-024 an. Ein Vorgang hat genau einen aktuellen Status; Vormerkung, finanzielle Freigabe, Auswahl, Direktreparatur, Auftrag und Termin bleiben unterscheidbare Informationen.

Es gibt zwei Wege zur Reparatur: **Angebote einholen**, eines auswählen und beauftragen, oder ohne Angebot direkt eine **Direktreparatur** beauftragen (GR-REP-015). Nach einem negativen Ergebnis stehen dieselben zwei Wege in einem neuen Reparaturschritt offen (GR-REP-017).

Ein Klärungsfall (GR-ORG-005) ist noch kein Vorgang und hat keinen Status; erst mit der Übernahme beziehungsweise Übertragung und der Bestätigung der Importzeile entsteht der Vorgang (T-01). Die Vorgangsfreigabe (GR-REP-023) ist ebenfalls kein Status, sondern eine Information am Vorgang.

## Statusdefinitionen

| Status | Bedeutung |
| --- | --- |
| Neu | Neu angelegter oder nach Neu wieder geöffneter Reparaturbedarf; im aktuellen Bearbeitungsabschnitt noch keine versendete Anfragemail, kein Angebot und keine Beauftragung. Ein unversandter Anfragemailentwurf sowie eine geplante Direktreparatur mit unversandtem Auftragsmailentwurf oder offener Freigabeanfrage ändern den Status noch nicht. |
| Angebote einholen | Anfragemails sind versendet oder Angebote eingegangen; Angebote werden bewertet oder zur finanziellen Freigabe vorgemerkt, weitere Anfragemails sind möglich. Für den aktuellen Schritt liegt noch keine feste Auswahl vor. |
| Angebot ausgewählt | Ein geeignetes Angebot des aktuellen Schritts ist fest ausgewählt; der automatisch erstellte Auftragsmailentwurf ist bearbeitbar. Die tatsächliche Beauftragung ist noch nicht bestätigt. |
| Beauftragt | Tatsächliche Auftragserteilung bestätigt; Durchführung noch nicht gemeldet. Erfolgreicher Auftragsmailversand setzt diesen Status automatisch. |
| Ergebnis prüfen | Durchführung bekannt; Ergebnisprüfung beziehungsweise nach negativem Ergebnis die Entscheidung über den nächsten Schritt steht aus. |
| Abgeschlossen | Verantwortlicher hat den Erfolg bestätigt; Endzustand. |
| Storniert | Reparaturbedarf entfallen; ein aktiver Auftrag ist dokumentiert beendet. Kann nach GR-REP-022 wieder geöffnet werden. |

Eine negative Ergebnisprüfung dokumentiert einen Grund und ändert den Status zunächst nicht. Danach kehrt der Verantwortliche zu Angebote einholen zurück oder beauftragt eine Direktreparatur; beides legt einen neuen Schritt an. „Terminiert“, „Freigabe ausstehend“ und „Nachbesserung erforderlich“ sind keine zusätzlichen Status.

## Zustandsdiagramm

```mermaid
stateDiagram-v2
    state "Angebote einholen" as Angebote
    state "Angebot ausgewählt" as Auswahl
    state "Ergebnis prüfen" as Pruefung
    [*] --> Neu: Anlage
    Neu --> Angebote: erste Anfragemail versendet oder erstes Angebot eingegangen
    Neu --> Beauftragt: Direktreparatur beauftragt
    Angebote --> Auswahl: feste Auswahl, ausreichende Freigabe
    Auswahl --> Beauftragt: Auftragsmail erfolgreich versandt / externe Erteilung belegt
    Beauftragt --> Pruefung: Durchführung gemeldet
    Pruefung --> Angebote: negatives Ergebnis, Grund, neue Angebote einholen
    Pruefung --> Beauftragt: negatives Ergebnis, Grund, Direktreparatur beauftragt
    Pruefung --> Abgeschlossen: Erfolg bestätigt
    Neu --> Storniert: Bedarf entfällt
    Angebote --> Storniert: Bedarf entfällt
    Auswahl --> Storniert: Bedarf entfällt
    Beauftragt --> Storniert: Bedarf entfällt, Auftrag beendet
    Pruefung --> Storniert: Bedarf entfällt
    Storniert --> Neu: wieder öffnen, Obergrenze beachten
    Storniert --> Angebote: wieder öffnen, Obergrenze beachten
    Storniert --> Auswahl: wieder öffnen, Obergrenze und Auswahl nachweisen
    Storniert --> Beauftragt: wieder öffnen, Obergrenze und Auftrag nachweisen
    Storniert --> Pruefung: wieder öffnen, Obergrenze und Durchführung nachweisen
    Abgeschlossen --> [*]
```

Die Anlage und die folgende Übergangstabelle präzisieren die Kanten. Der Startpunkt führt nach Neu; er ist kein eigener fachlicher Status. Die fünf Wiederöffnungskanten sind nur innerhalb der individuellen Obergrenze und mit fachlich passendem Ziel zulässig.

## Vorgangsanlage

| ID | Initialer Status | Auslöser / handelnde Person | Voraussetzung und Nachweis | Regeln |
| --- | --- | --- | --- | --- |
| T-01 | Neu; beim Excel-Import von Altbestand der Status der Zeile | Anlage, manuell oder bestätigte Excel-Zeile | Pflichtangaben und eindeutige Zuständigkeit (Matrix oder Übernahme/Übertragung eines Klärungsfalls); Quelle beziehungsweise manuelles Anlageereignis. Anlage ist kein Statuswechsel. Ab Beauftragt entsteht beim Import ein Bestandsauftrag; ein importiertes Storniert hat die Wiederöffnungsobergrenze Neu. | GR-REP-001, GR-REP-016, GR-ORG-002, GR-ORG-005, GR-INT-001 |

## Vollständige Übergangstabelle

„Verantwortlicher“ meint ausschließlich die dem Vorgang zugeordnete Person (GR-ORG-001). Die Geschäftsführung bearbeitet Freigaben, führt aber keine operativen Statuswechsel aus. Nachweise dokumentieren Ereignisse, keine zusätzliche Genehmigung.

| ID | Von → Nach | Auslöser / handelnde Person | Voraussetzung und Nachweis | Regeln |
| --- | --- | --- | --- | --- |
| T-03 | Neu → Angebote einholen | Erste Anfragemail erfolgreich versendet oder erstes Angebot eingegangen (manuell angelegt oder aus dem Postfach übernommen) | Schrittbezug; versendete Anfragemail beziehungsweise Angebot | GR-REP-002, GR-REP-009, GR-REP-016, GR-INT-007 |
| T-04 | Neu → Beauftragt | Direktreparatur beauftragt: Auftragsmail erfolgreich versandt oder externe Erteilung dokumentiert | Anbieter, Mailadresse, Umfang und Betrag bestimmt; ausreichende Freigabe; kein anderer aktiver Auftrag; tatsächlicher Zeitpunkt und Nachweis | GR-REP-002, GR-REP-010, GR-REP-014, GR-REP-015, GR-INT-008 |
| T-05 | Angebot ausgewählt → Beauftragt | Erfolgreicher Auftragsmailversand; alternativ dokumentierte externe Erteilung | Geeignetes Angebot fest ausgewählt, ausreichende finanzielle Freigabe und kein anderer aktiver Auftrag. Erst tatsächliche Erteilung erzeugt Auftrag und Beauftragt; Zustimmung, Entwurf und bloßer Sendeversuch genügen nicht. | GR-REP-004–007, GR-REP-010, GR-REP-014, GR-REP-016, GR-INT-007, GR-INT-008 |
| T-06 | Beauftragt → Ergebnis prüfen | Verantwortlicher meldet die Durchführung | Auftrag eindeutig zugeordnet; Auftrag danach durchgeführt und nicht mehr aktiv; Erfolg noch nicht behauptet | GR-REP-016 |
| T-07 | Ergebnis prüfen → Abgeschlossen | Verantwortlicher bestätigt Erfolg | Ergebnisprüfung und Person dokumentiert; kein aktiver Auftrag | GR-REP-002, GR-REP-017 |
| T-08 | Ergebnis prüfen → Angebote einholen | Verantwortlicher kehrt zur Angebotseinholung zurück | Negatives Ergebnis mit Grund dokumentiert; neuer Reparaturschritt | GR-REP-002, GR-REP-009, GR-REP-017 |
| T-09 | Ergebnis prüfen → Beauftragt | Verantwortlicher beauftragt nach negativem Ergebnis eine Direktreparatur | Negatives Ergebnis mit Grund; neuer Schritt mit Anbieter, Umfang und Betrag; ausreichende Freigabe; tatsächliche Erteilung per Auftragsmail oder extern; kein anderer aktiver Auftrag | GR-REP-002, GR-REP-015, GR-REP-017, GR-INT-008 |
| T-10 | Neu → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Bedarfsentfall und Ausgangsstatus gespeichert | GR-REP-018 |
| T-11 | Angebote einholen → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Wie T-10; keine zusätzliche Freigabeentscheidung | GR-REP-018 |
| T-12 | Beauftragt → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Beendigung des aktiven Auftrags mit Nachweis dokumentiert; Ausgangsstatus gespeichert; Kosten bleiben erhalten | GR-REP-018, GR-HIST-002 |
| T-13 | Ergebnis prüfen → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Bedarfsentfall und Ausgangsstatus dokumentiert | GR-REP-018 |
| T-14 | Storniert → Neu | Verantwortlicher wählt Wiederöffnung nach Neu | Zulässiges Ziel gemäß gespeichertem Ausgangsstatus; Historie und frühere Kosten/Schritte bleiben erhalten | GR-REP-022 |
| T-15 | Storniert → Angebote einholen | Verantwortlicher wählt Wiederöffnung nach Angebote einholen | Ausgangsstatus war mindestens Angebote einholen; keine automatische neue Auswahl, Mail oder Beauftragung | GR-REP-022 |
| T-16 | Storniert → Beauftragt | Verantwortlicher öffnet mit nachgewiesener tatsächlicher Auftragserteilung wieder | Ausgangsstatus war mindestens Beauftragt; ausreichende Freigabe, tatsächlich aktiver Auftrag in einem neuen Schritt, höchstens einer gleichzeitig; frühere beendete Aufträge bleiben beendet | GR-REP-022, GR-REP-002, GR-REP-014 |
| T-17 | Storniert → Ergebnis prüfen | Verantwortlicher wählt Wiederöffnung nach Ergebnis prüfen | Ausgangsstatus war Ergebnis prüfen; Durchführung belegt, keine erfundene neue Ausführung | GR-REP-022, GR-REP-017 |
| T-18 | Angebote einholen → Angebot ausgewählt | Verantwortlicher wählt geeignetes Angebot fest aus | Auswahl nach ausreichender Geschäftsführungsfreigabe, mit gleichzeitiger Verantwortlichenfreigabe oder auf Grundlage einer bestehenden Vorgangsfreigabe; Auswahl gesperrt, Auftragsmailentwurf automatisch erzeugt, noch kein Auftrag | GR-REP-004–007, GR-REP-016, GR-REP-023, GR-INT-007 |
| T-20 | Angebot ausgewählt → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Ausgangsstatus gespeichert; keine Auftragserteilung aus einem Entwurf | GR-REP-018, GR-REP-022 |
| T-21 | Storniert → Angebot ausgewählt | Verantwortlicher wählt Wiederöffnung nach Angebot ausgewählt | Ausgangsstatus war mindestens Angebot ausgewählt; gültige feste Auswahl vorhanden, keine neue Auswahl oder doppelter Entwurf, kein Versand durch Wiederöffnung | GR-REP-022, GR-INT-007 |

Die Übergangstabelle enthält 18 zulässige Statuswechsel. T-01 beschreibt separat die Anlage. Mit Angebot verläuft eine Reparatur über T-03, T-18 und T-05, als Direktreparatur über T-04. Nach negativem Ergebnis folgen T-08 (danach T-18, T-05) oder T-09. T-02 und T-19 sind mit U-01 entfallen; ihre IDs werden nicht wiederverwendet.

**Vollständigkeitsgrenze:** Andere Statuswechsel sind nicht vorgesehen. Abgeschlossen hat keine fachliche Ausgangskante. Storniert hat ausschließlich die begrenzten Wiederöffnungskanten. Abgewiesene Versuche verändern den Status nicht. Der Diagrammpunkt `[*]` ist kein zusätzlicher Vorgangsstatus.

### Obergrenze bei Wiederöffnung

| Status unmittelbar vor dieser Stornierung | Wählbare aktive Zielstatus, unter Wahrung der jeweiligen Nachweise |
| --- | --- |
| Neu (auch: als storniert importierter Altbestand) | Neu |
| Angebote einholen | Neu, Angebote einholen |
| Angebot ausgewählt | Neu, Angebote einholen, Angebot ausgewählt |
| Beauftragt | Neu, Angebote einholen, Angebot ausgewählt, Beauftragt |
| Ergebnis prüfen | Neu, Angebote einholen, Angebot ausgewählt, Beauftragt, Ergebnis prüfen |

Entscheidend ist der Ausgangsstatus der aktuellen Stornierung, nicht der höchste frühere Status. Beispiel: Ein Vorgang war schon Ergebnis prüfen, kehrte nach Angebote einholen zurück und wurde dort storniert. Er darf nach Neu oder Angebote einholen wieder geöffnet werden. Eine frühere Freigabe oder beendete Beauftragung wird durch die Wiederöffnung weder gelöscht noch automatisch neu wirksam (GR-REP-022, GR-REP-023).

### Ereignisse ohne Statuswechsel

| Ereignis | Statuswirkung / gesonderte Information | Regeln |
| --- | --- | --- |
| Angebotsbewertung, Vormerkung, Anfrage, Zustimmung, Ablehnung, Rückzug | Kein Wechsel; Vormerkung, Entscheidung und verbindliche Auswahl getrennt zeigen | GR-REP-003–008, GR-REP-019 |
| Anfragemailentwurf, Versandfehler einer Anfragemail, weitere Anfragemails oder Angebote in Angebote einholen | Kein Wechsel | GR-REP-009, GR-INT-007 |
| Direktreparatur geplant, Freigabe angefragt oder Auftragsmailentwurf vorhanden | Verbleib in Neu beziehungsweise Ergebnis prüfen bis zur tatsächlichen Erteilung | GR-REP-015, GR-INT-007 |
| Bearbeitung oder erneutes Öffnen eines vorhandenen Auftragsmailentwurfs | Kein erneutes Auswahlereignis, kein doppelter Entwurf oder Auftrag | GR-REP-004, GR-INT-007 |
| Versandfehler | Kein Wechsel und kein Auftrag; Versandstand sichtbar | GR-INT-008 |
| Negative Ergebnisprüfung mit Grund, noch ohne Folgeaktion | Verbleib in Ergebnis prüfen | GR-REP-017 |
| Termin erfassen/ändern | Kein Wechsel; aktuelle und frühere Termine am Auftrag | GR-REP-020 |
| Verspätetes Angebot zum bereits beauftragten Schritt | Kein Wechsel; Ungeprüft und als verspätet erkennbar | GR-REP-009 |
| Folgeauftrag oder Nachbesserung bei bestehender Vorgangsfreigabe | Keine weitere Freigabe; Eintrag in der Kostenabweichungsliste, sobald die Mehrkosten 20 % des Ausgangswerts übersteigen | GR-REP-023, GR-REP-024 |

Abgeschlossen ist endgültig; erneuter Bedarf wird als neuer Vorgang erfasst (O-03).

## Nächste Aktion und zuständige Person

Hinweise werden aus vorhandenen Fakten abgeleitet und sind keine zusätzlichen Aufgabenstatus. Die erste zutreffende Zeile bestimmt die angezeigte nächste Aktion.

| Bearbeitungsstand | Angezeigte nächste Aktion | Zuständigkeit |
| --- | --- | --- |
| Freigabeanfrage ausstehend | Freigabe entscheiden | Geschäftsführung, in Demodaten Clara Fink |
| Auftragsmail mit Versandfehler | Auftragsmail prüfen und erneut senden | Verantwortlicher |
| Neu, Direktreparatur mit Auftragsmailentwurf | Auftragsmail prüfen, bearbeiten und absenden | Verantwortlicher |
| Neu, Anfragemailentwurf vorhanden | Anfragemail prüfen und absenden | Verantwortlicher |
| Neu | Anfragemails an Anbieter senden oder Direktreparatur beauftragen | Verantwortlicher |
| Angebote einholen, Geschäftsführung hat abgelehnt | Anderes Angebot für eine Anfrage benennen; gegebenenfalls weitere einholen | Verantwortlicher |
| Angebote einholen, Geschäftsführung hat genehmigt, noch keine Auswahl | Gedecktes Angebot auswählen | Verantwortlicher |
| Angebote einholen, Angebote aus dem Postfach noch nicht bestätigt | Angebotsmails prüfen und übernehmen | Verantwortlicher |
| Angebote einholen, noch kein Angebot | Auf Angebote warten; bei Bedarf weitere Anbieter per Anfragemail anfragen | Verantwortlicher |
| Angebote einholen | Angebote bewerten; erforderliche Freigabe anfragen oder gedecktes Angebot auswählen | Verantwortlicher |
| Angebot ausgewählt, Mailentwurf vorhanden | Auftragsmail prüfen, bearbeiten und absenden | Verantwortlicher |
| Beauftragt | Durchführung verfolgen; Termin bei Bedarf pflegen | Verantwortlicher |
| Ergebnis prüfen, noch kein Ergebnis | Ergebnis prüfen | Verantwortlicher |
| Ergebnis prüfen, negativ mit Grund | Zu Angebote einholen zurückkehren oder Direktreparatur beauftragen | Verantwortlicher |
| Storniert | Keine laufende Reparaturaktion; bei erneutem Bedarf zulässig wieder öffnen | Verantwortlicher |
| Abgeschlossen | Keine operative Folgeaktion | Keine |

Klärungsfälle und nicht zugeordnete Postfachmails sind keine Vorgänge und stehen nicht in dieser Tabelle; ihre nächste Aktion ist das Zu-sich-Nehmen beziehungsweise die Übertragung (GR-ORG-005) oder die Zuordnung zu einem eigenen Vorgang (GR-INT-001). Ein Eintrag in der Kostenabweichungsliste erzeugt keine Aufgabe (GR-REP-024).
