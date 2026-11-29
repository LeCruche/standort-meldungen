# Statusmodell

Dieses Modell wendet GR-REP-014 bis GR-REP-024 an. Es ergänzt keine Freigabestufe. Ein Vorgang hat genau einen aktuellen Status; Vormerkung, finanzielle Freigabe, Auswahlereignis, Auftrag und Termin bleiben unterscheidbare Informationen. Die feste Auswahl wirkt sich jetzt ausdrücklich auf den Vorgangsstatus aus.

„Neu“ bezeichnet einen neu angelegten Vorgang mit dem Status Offen und ist kein eigener Status. Die Anlage ist kein Übergang aus einem Status „Neu“. Bei der Erfassung einer bereits durchgeführten Direktreparatur wird aus Offen unmittelbar Ergebnis prüfen; dafür ist kein separater manueller Zwischenschritt erforderlich.

Ein Klärungsfall (GR-ORG-005) ist noch kein Vorgang und hat keinen Status; erst mit der Übernahme beziehungsweise Übertragung und der Bestätigung der Anlage entsteht der Vorgang in Offen (T-01). Die Vorgangsfreigabe (GR-REP-023) ist ebenfalls kein Status, sondern eine Information am Vorgang.

## Statusdefinitionen

| Status | Bedeutung |
| --- | --- |
| Offen | Regulärer oder wiederaufgenommener Reparaturbedarf; im aktuellen Bearbeitungsabschnitt noch keine Angebotseinholung oder Beauftragung. Historische Schritte bleiben erhalten. |
| Angebote offen | Externe Angebote werden eingeholt, erfasst, geprüft oder zur finanziellen Freigabe vorgemerkt; für den aktuellen Schritt liegt noch keine feste Auswahl vor. |
| Angebot ausgewählt | Ein geeignetes Angebot des aktuellen Schritts ist fest ausgewählt; der automatisch erstellte Auftragsmailentwurf ist bearbeitbar. Die tatsächliche Beauftragung ist noch nicht bestätigt. |
| Beauftragt | Tatsächliche Auftragserteilung bestätigt; Durchführung noch nicht gemeldet. Erfolgreicher Auftragsmailversand setzt diesen Status automatisch. |
| Ergebnis prüfen | Durchführung bekannt; Ergebnisprüfung, begründete Rückkehr zur Angebotsbearbeitung oder direkte Vorbereitung eines Folgeauftrags steht aus. |
| Abgeschlossen | Verantwortlicher hat den Erfolg bestätigt; Endzustand. |
| Storniert | Reparaturbedarf entfallen; bestehende Aufträge dokumentiert beendet. Kann nach GR-REP-022 wieder geöffnet werden. |

Eine negative Ergebnisprüfung dokumentiert einen Grund und ändert den Status zunächst nicht. Danach kann der Verantwortliche entweder zu Angebote offen zurückkehren oder direkt ein Folgeangebot für einen neuen Schritt bearbeiten und auswählen. Beim direkten Weg führt die feste Auswahl nach ausreichender Freigabe zunächst zu Angebot ausgewählt. Erst bestätigte Auftragserteilung, insbesondere erfolgreicher Auftragsmailversand, führt zu Beauftragt. Der Zwischenstatus Angebote offen ist dabei weiterhin nicht erforderlich. „Terminiert“, „Freigabe ausstehend“ und „Nachbesserung erforderlich“ sind keine zusätzlichen Status.

## Zustandsdiagramm

```mermaid
stateDiagram-v2
    state "Angebote offen" as Angebote
    state "Angebot ausgewählt" as Auswahl
    state "Ergebnis prüfen" as Pruefung
    [*] --> Offen: Anlage
    Offen --> Pruefung: bereits durchgeführte Direktreparatur erfassen
    Offen --> Angebote: Angebote einholen oder erfassen
    Offen --> Beauftragt: direkte Auftragserteilung bestätigt
    Angebote --> Auswahl: feste Auswahl, ausreichende Freigabe
    Auswahl --> Beauftragt: Auftragsmail erfolgreich versandt / externer Auftrag belegt
    Beauftragt --> Pruefung: Durchführung gemeldet
    Pruefung --> Angebote: negatives Ergebnis, Grund, Rückkehr
    Pruefung --> Auswahl: Folgeangebot fest ausgewählt, ausreichende Freigabe
    Pruefung --> Beauftragt: Folgeauftrag ohne Angebot bestätigt
    Pruefung --> Abgeschlossen: Erfolg bestätigt
    Offen --> Storniert: Bedarf entfällt
    Angebote --> Storniert: Bedarf entfällt
    Auswahl --> Storniert: Bedarf entfällt
    Beauftragt --> Storniert: Bedarf entfällt, Auftrag beendet
    Pruefung --> Storniert: Bedarf entfällt
    Storniert --> Offen: wieder öffnen, Obergrenze beachten
    Storniert --> Angebote: wieder öffnen, Obergrenze beachten
    Storniert --> Auswahl: wieder öffnen, Obergrenze und Auswahl nachweisen
    Storniert --> Beauftragt: wieder öffnen, Obergrenze und Auftrag nachweisen
    Storniert --> Pruefung: wieder öffnen, Obergrenze und Durchführung nachweisen
    Abgeschlossen --> [*]
```

Die Anlage und die folgende Übergangstabelle präzisieren die Kanten. Der Startpunkt führt nach Offen; er ist kein eigener fachlicher Status. Die fünf Wiederöffnungskanten sind nur innerhalb der individuellen Obergrenze und mit fachlich passendem Ziel zulässig.

## Vorgangsanlage

| ID | Initialer Status | Auslöser / handelnde Person | Voraussetzung und Nachweis | Regeln |
| --- | --- | --- | --- | --- |
| T-01 | Offen | Anlage, manuell oder bestätigter Import | Pflichtangaben und eindeutige Zuständigkeit (Matrix oder Übernahme/Übertragung eines Klärungsfalls); Quelle/Anlageereignis. Anlage ist kein Statuswechsel. | GR-REP-001, GR-REP-016, GR-ORG-002, GR-ORG-005 |

## Vollständige Übergangstabelle

„Verantwortlicher“ meint ausschließlich die dem Vorgang zugeordnete Person (GR-ORG-001). Die Geschäftsführung bearbeitet Freigaben, führt aber keine operativen Statuswechsel aus. Bei nachgewiesenen importierten Erklärungen gelten zusätzlich GR-INT-002 und GR-INT-004. Nachweise dokumentieren Ereignisse, keine zusätzliche Genehmigung.

| ID | Von → Nach | Auslöser / handelnde Person | Voraussetzung und Nachweis | Regeln |
| --- | --- | --- | --- | --- |
| T-02 | Offen → Ergebnis prüfen | Bereits durchgeführte Direktreparatur erfassen | Durchführung und Kosten zugeordnet; vorhandene Veranlassungs-/Freigabeinformationen, Unsicherheit kenntlich; kein Auftrag erzeugt. Bei gemeinsamer Anlage und Erfassung direkt in derselben Aktion, ohne zusätzlichen Pflichtschritt. | GR-REP-015, GR-REP-016, GR-REP-021 |
| T-03 | Offen → Angebote offen | Verantwortlicher fordert Angebote an oder erfasst ein externes Angebot | Schrittbezug; Einholungs-/Erfassungsereignis | GR-REP-002, GR-REP-009, GR-REP-016 |
| T-04 | Offen → Beauftragt | Direkte Auftragserteilung bestätigt | Betrag/Umfang bestimmt, ausreichende Freigabe, kein anderer aktiver Auftrag; tatsächlicher Zeitpunkt und Nachweis; bei Auftragsmail automatisch mit erfolgreichem Versand | GR-REP-002, GR-REP-010–014, GR-REP-016, GR-INT-008 |
| T-05 | Angebot ausgewählt → Beauftragt | Erfolgreicher Auftragsmailversand; alternativ dokumentierte externe Erteilung | Geeignetes Angebot fest ausgewählt, ausreichende finanzielle Freigabe und kein anderer aktiver Auftrag. Erst tatsächliche Erteilung erzeugt Auftrag und Beauftragt automatisch; Zustimmung, Entwurf und bloßer Sendeversuch genügen nicht. | GR-REP-004–007, GR-REP-010–014, GR-REP-016, GR-INT-007, GR-INT-008 |
| T-06 | Beauftragt → Ergebnis prüfen | Durchführung gemeldet / bestätigt übernommen | Auftrag eindeutig zugeordnet, Durchführung belegt; Auftrag nicht mehr aktiv; Erfolg noch nicht behauptet | GR-REP-016, GR-INT-004 |
| T-07 | Ergebnis prüfen → Abgeschlossen | Verantwortlicher bestätigt Erfolg | Ergebnisprüfung und Person dokumentiert; kein noch aktiver Auftrag | GR-REP-002, GR-REP-017 |
| T-08 | Ergebnis prüfen → Angebote offen | Verantwortlicher kehrt zur Angebotsbearbeitung zurück | Negatives Ergebnis mit Grund dokumentiert; neuer Reparaturschritt. Externes Folgeangebot kann bereits vorliegen, weitere Einholung ist nicht zwingend. | GR-REP-002, GR-REP-009, GR-REP-017 |
| T-09 | Ergebnis prüfen → Beauftragt | Direkter Folgeauftrag ohne Angebot nach negativer Prüfung | Negatives Ergebnis mit Grund; neuer Schritt mit bestimmtem Auftragsumfang/Betrag, ausreichende Freigabe, tatsächliche Auftragserteilung und kein anderer aktiver Auftrag. Kein künstliches Angebot; Folgeaufträge mit fester Angebotsauswahl verwenden T-19 und T-05. | GR-REP-002, GR-REP-010–014, GR-REP-017, GR-INT-008 |
| T-10 | Offen → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Bedarfsentfall und Ausgangsstatus gespeichert; bestehende Aufträge beendet | GR-REP-018 |
| T-11 | Angebote offen → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Wie T-10; keine zusätzliche Freigabeentscheidung | GR-REP-018 |
| T-12 | Beauftragt → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Beendigung des erteilten Auftrags dokumentiert; Ausgangsstatus gespeichert; Kosten nicht stillschweigend gelöscht | GR-REP-018, GR-HIST-002 |
| T-13 | Ergebnis prüfen → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Bedarfsentfall, Ausgangsstatus und Beendigung bestehender Aufträge dokumentiert | GR-REP-018 |
| T-14 | Storniert → Offen | Verantwortlicher wählt Wiederöffnung nach Offen | Zulässiges Ziel gemäß gespeichertem Ausgangsstatus; Historie und frühere Kosten/Schritte bleiben erhalten | GR-REP-022 |
| T-15 | Storniert → Angebote offen | Verantwortlicher wählt Wiederöffnung nach Angebote offen | Ausgangsstatus war mindestens Angebote offen; keine automatische neue Auswahl, Mail oder Beauftragung | GR-REP-022 |
| T-16 | Storniert → Beauftragt | Verantwortlicher öffnet mit nachgewiesener tatsächlicher Auftragserteilung wieder | Ausgangsstatus war mindestens Beauftragt; ausreichende Freigabe, tatsächlich aktiver Auftrag, höchstens einer gleichzeitig; frühere beendete Aufträge bleiben beendet | GR-REP-022, GR-REP-002, GR-REP-014 |
| T-17 | Storniert → Ergebnis prüfen | Verantwortlicher wählt Wiederöffnung nach Ergebnis prüfen | Ausgangsstatus war Ergebnis prüfen; Durchführung belegt, keine erfundene neue Ausführung | GR-REP-022, GR-REP-015–017 |
| T-18 | Angebote offen → Angebot ausgewählt | Verantwortlicher wählt geeignetes Angebot fest aus | Auswahl nach ausreichender Geschäftsführungsfreigabe, mit gleichzeitiger Verantwortlichenfreigabe oder auf Grundlage einer bestehenden Vorgangsfreigabe; Auswahl gesperrt, Auftragsmailentwurf automatisch erzeugt, noch kein Auftrag | GR-REP-004–007, GR-REP-016, GR-REP-023, GR-INT-007 |
| T-19 | Ergebnis prüfen → Angebot ausgewählt | Verantwortlicher wählt Folgeangebot direkt fest aus | Negative Prüfung mit Grund; neuer Reparaturschritt, geeignetes externes Angebot, ausreichende finanzielle Freigabe (in der Regel die bestehende Vorgangsfreigabe). Automatischer bearbeitbarer Entwurf; kein verpflichtender Wechsel zu Angebote offen | GR-REP-002, GR-REP-004–007, GR-REP-009, GR-REP-017, GR-REP-023, GR-INT-007 |
| T-20 | Angebot ausgewählt → Storniert | Verantwortlicher dokumentiert entfallenen Bedarf | Ausgangsstatus gespeichert; keine Auftragserteilung aus einem Entwurf. Bestehende frühere Aufträge dokumentiert beendet | GR-REP-018, GR-REP-022 |
| T-21 | Storniert → Angebot ausgewählt | Verantwortlicher wählt Wiederöffnung nach Angebot ausgewählt | Ausgangsstatus war mindestens Angebot ausgewählt; gültige feste Auswahl vorhanden, keine neue Auswahl oder doppelter Entwurf, kein Versand durch Wiederöffnung | GR-REP-022, GR-INT-007 |

Die Übergangstabelle enthält 20 zulässige Statuswechsel (T-02 bis T-21). T-01 beschreibt separat die Anlage im Status Offen. Mit Folgeangebot verläuft die Nachbesserung ohne Angebote offen über T-19 und T-05 oder nach erneuter Angebotsbearbeitung über T-08, T-18 und T-05. T-09 bleibt für einen direkten Folgeauftrag ohne Angebot erhalten. Bestehende IDs bleiben den beschriebenen fachlichen Ereignissen zugeordnet; T-05 beginnt jetzt in Angebot ausgewählt.

**Vollständigkeitsgrenze:** Andere Statuswechsel sind nicht vorgesehen. Abgeschlossen hat keine fachliche Ausgangskante. Storniert hat ausschließlich die begrenzten Wiederöffnungskanten. Abgewiesene Versuche verändern den Status nicht. Der Diagrammpunkt `[*]` ist kein zusätzlicher Vorgangsstatus.

### Obergrenze bei Wiederöffnung

| Status unmittelbar vor dieser Stornierung | Wählbare aktive Zielstatus, unter Wahrung der jeweiligen Nachweise |
| --- | --- |
| Offen | Offen |
| Angebote offen | Offen, Angebote offen |
| Angebot ausgewählt | Offen, Angebote offen, Angebot ausgewählt |
| Beauftragt | Offen, Angebote offen, Angebot ausgewählt, Beauftragt |
| Ergebnis prüfen | Offen, Angebote offen, Angebot ausgewählt, Beauftragt, Ergebnis prüfen |

Entscheidend ist der Ausgangsstatus der aktuellen Stornierung, nicht der höchste frühere Status. Beispiel: Ein Vorgang war schon Ergebnis prüfen, kehrte nach Angebote offen zurück und wurde dort storniert. Er darf nach Offen oder Angebote offen wieder geöffnet werden. Eine frühere Freigabe oder beendete Beauftragung wird durch die Wiederöffnung weder gelöscht noch automatisch neu wirksam; ihre fachliche Deckung beziehungsweise ihr Zustand bleibt nachzuweisen (GR-REP-012, GR-REP-022).

### Ereignisse ohne Statuswechsel

| Ereignis | Statuswirkung / gesonderte Information | Regeln |
| --- | --- | --- |
| Angebotsbewertung, Vormerkung, Anfrage, Zustimmung, Ablehnung | Kein Wechsel; Vormerkung, Entscheidung und verbindliche Auswahl getrennt zeigen | GR-REP-003–008, GR-REP-019 |
| Bearbeitung oder erneutes Öffnen eines vorhandenen Auftragsmailentwurfs | Verbleib in Angebot ausgewählt; kein erneutes Auswahlereignis, doppelter Entwurf oder Auftrag | GR-REP-004, GR-INT-007 |
| Negative Ergebnisprüfung mit Grund, noch ohne Folgeaktion | Verbleib in Ergebnis prüfen; Rückkehr nach Angebote offen oder direkte Folgeangebotsbearbeitung möglich | GR-REP-017 |
| Folgeangebot direkt in Ergebnis prüfen erfassen oder bewerten; zur Freigabe anfragen nur, solange keine Vorgangsfreigabe besteht | Verbleib in Ergebnis prüfen bis zur festen Auswahl. Diese ist ein eigener Statuswechsel nach Angebot ausgewählt über T-19. | GR-REP-009, GR-REP-017, GR-INT-007 |
| Termin erfassen/ändern | Kein Wechsel; aktuelle und frühere Termine am Auftrag | GR-REP-020 |
| Verspätetes Angebot zum bereits beauftragten Schritt | Kein Wechsel; Ungeprüft und als verspätet erkennbar | GR-REP-009 |
| Mailentwurf, Versandfehler oder unklares Versandresultat bei ausgewähltem Angebot | Verbleib in Angebot ausgewählt; kein bestätigter Auftrag; Versandstand separat | GR-INT-007, GR-INT-008 |
| Freigabeausnahme oder ungeklärter historischer Sachverhalt | Keine Statuswirkung, keine Abschlusssperre | GR-REP-021 |
| Betragskorrektur, Zusatz oder Mehrkosten bei bestehender Vorgangsfreigabe | Kein Wechsel und keine weitere Freigabe; Eintrag in der Kostenabweichungsliste, sobald die Mehrkosten 20 % des Ausgangswerts übersteigen | GR-REP-011, GR-REP-023, GR-REP-024 |
| Historische Information zum früheren Schritt übernehmen | Kein automatisches Zurücksetzen des neueren Zustands | GR-INT-005 |
| Weitere ausgeführte Direktreparatur in Ergebnis prüfen erfassen | Verbleib; zusätzliche Kosten und historische Freigabelage prüfen, ohne künstlichen Auftrag | GR-REP-002, GR-REP-015, GR-REP-021 |

T-02 beschreibt die Erfassung einer bereits durchgeführten Direktreparatur aus Offen. Bei gemeinsamer Vorgangsanlage und Direktreparaturerfassung ist Ergebnis prüfen unmittelbar das gespeicherte Ergebnis; es gibt keinen Status Neu und keine zusätzliche manuelle Zwischenaktion. Verspätete Meldungen verändern keinen neueren bestätigten Stand automatisch. Abgeschlossen ist endgültig; erneuter Bedarf wird als neuer Vorgang erfasst (O-03). Wiederöffnung aus Storniert ist festgelegt.

## Nächste Aktion und zuständige Person

**Darstellung (mit O-04 bestätigt):** Hinweise werden aus vorhandenen Fakten abgeleitet und sind keine zusätzlichen Aufgabenstatus. Blockierende Sachverhalte bleiben sichtbar; die zentrale nächste Aktion wird entsprechend priorisiert.

| Bearbeitungsstand | Angezeigte nächste Aktion | Zuständigkeit |
| --- | --- | --- |
| Freigabeanfrage ausstehend | Freigabe entscheiden | Geschäftsführung, in Demodaten Clara Fink |
| Versandresultat unklar | Versand-/Auftragsergebnis klären | Verantwortlicher |
| Offen | Reparaturbedarf bearbeiten; Angebot einholen oder direkt beauftragen | Verantwortlicher |
| Angebote offen, keine Auswahl und keine offene Anfrage | Externes Angebot erfassen/prüfen; erforderliche Freigabe anfragen oder gedecktes Angebot auswählen | Verantwortlicher |
| Geschäftsführung hat abgelehnt | Anderes Angebot für Anfrage benennen; gegebenenfalls weitere einholen | Verantwortlicher |
| Geschäftsführung hat genehmigt, noch keine verbindliche Auswahl | Gedecktes Angebot auswählen | Verantwortlicher |
| Angebot ausgewählt, Mailentwurf vorhanden | Auftragsmail prüfen, bearbeiten und absenden | Verantwortlicher |
| Beauftragt | Durchführung verfolgen; Termin bei Bedarf pflegen | Verantwortlicher |
| Ergebnis prüfen, noch kein Ergebnis | Ergebnis prüfen | Verantwortlicher |
| Ergebnis prüfen, negativ mit Grund | Direktes Folgeangebot bearbeiten/auswählen oder zu Angebote offen zurückkehren | Verantwortlicher |
| Storniert | Keine laufende Reparaturaktion; bei erneutem Bedarf zulässig wieder öffnen | Verantwortlicher |
| Abgeschlossen | Keine operative Folgeaktion | Keine; historische Ausnahmen bleiben auswertbar |

Ein Ausnahmeneintrag erzeugt keine nachträgliche Freigabeaufgabe. Historische Unsicherheit kann als Hinweis erscheinen, ohne den Reparaturabschluss zu blockieren. Klärungsfälle sind keine Vorgänge und stehen nicht in dieser Tabelle; ihre nächste Aktion ist das Zu-sich-Nehmen durch eine Verantwortliche des Standorts beziehungsweise die Übertragung durch die Geschäftsführung (GR-ORG-005). Ein Eintrag in der Kostenabweichungsliste erzeugt ebenfalls keine Aufgabe (GR-REP-024).
