# Fachliche Abnahmeszenarien

Alle Personen, Anbieter, Kennungen, Beträge und Ereignisse sind **Demodaten**. Jeder Ablauf startet isoliert mit seinen angegebenen Ausgangsdaten; ein Szenario verändert nicht die Ausgangsdaten anderer Szenarien. Geldwerte sind brutto in EUR. Zeitangaben beziehen sich auf Europe/Vienna im November 2026. Die Abläufe sind fachliche Prüfbeschreibungen, keine physischen Testdateien.

Gemeinsame Organisation: Matrix im [Fachkontext](fachkontext.md), Geschäftsführung Clara Fink. Anna Berger verantwortet Haustechnik in Nord und West; Markus Leitner Haustechnik in Süd. Demo Klima GmbH (`angebot@demo-klima.example`) und Demo Service GmbH (`service@demo-service.example`) sind fiktive Anbieter. „Freigabe vorhanden“ bedeutet jeweils belegter Zeitpunkt, Person/Rolle, Gesamtkostenrahmen und Bezug auf Angebot oder Direktreparatur mit Leistungsumfang. Ist für einen Vorgang bereits eine Vorgangsfreigabe vorhanden (GR-REP-023), braucht er für weitere Beauftragungen keine weitere Freigabe.

## ORG – Organisation und Zugriffsrechte

### SZ-ORG-001 – Sichtbare Rollenwahl und Geschäftsführungsrechte

**Ausgangsdaten:** Die sieben Demopersonen einschließlich Clara sind verfügbar; `D-NORD-01` gehört Anna, `D-SUED-01` Markus. Eine Anfrage über 12.000 € ist offen.

**Aktion:** Clara, dann Anna sichtbar auswählen. Clara öffnet beide Vorgänge, entscheidet die Anfrage und versucht Beschreibung, Angebot, Termin, Mailentwurf und Status operativ zu ändern.

**Erwartet:** Clara darf alle Vorgänge lesen und Freigaben bearbeiten; alle operativen Änderungsversuche bleiben ohne Wirkung. Bei Anna sind Name, Rolle und ausschließlich eigene Vorgänge sichtbar. Jede erlaubte Entscheidung ist der gewählten Person/Rolle zugeordnet. Anforderungen: ANF-ORG-001, ANF-ORG-002.

### SZ-ORG-002 – Fremdes Lesen/Bearbeiten ausgeschlossen und Pflichtangaben

**Ausgangsdaten:** Anna ist aktiv; `D-SUED-01` gehört Markus und hat ein Angebot aus einer Postfachmail, die nur ihm zugeordnet ist. Für eine neue eigene Meldung fehlen Standort und Themenbereich.

**Aktion:** Anna sucht den fremden Vorgang in Übersicht und Export, versucht den direkten Aufruf seiner Details, seiner Historie und der zugeordneten Mail sowie eine Änderung und die unvollständige Anlage.

**Erwartet:** Fremder Vorgang weder lesbar noch bearbeitbar oder exportierbar. Kein Zugriff auf Details, Historie und die nur ihm zugeordnete Mail; keine unvollständige Anlage. Eigene Zuständigkeiten bleiben zugänglich. Anforderungen: ANF-ORG-002, ANF-REP-001, ANF-INT-008.

### SZ-ORG-003 – Zuständigkeit beim Excel-Import

**Ausgangsdaten:** Anna importiert eine Vorgangsliste mit drei Zeilen: Zeile 2 Nord, Haustechnik, „Lüftung Nord defekt“; Zeile 3 Süd, ohne Themenbereich, „Gerät defekt“; Zeile 4 Nord, IT, „Drucker Nord defekt“, zuständig ist David.

**Aktion:** Anna prüft die Vorschau und übernimmt Zeile 2. Sie versucht, Zeile 4 zu sehen und zu übernehmen. Danach öffnet David die Vorschau.

**Erwartet:** Zeile 2 ergibt einen Vorgang in Neu mit Anna als Verantwortlicher. Zeile 3 erzeugt keinen Vorgang, keinen Status und keine erfundene Zuständigkeit, sondern einen für alle sichtbaren Klärungsfall; Übernahme und Übertragung siehe SZ-ORG-004. Zeile 4 ist eindeutig David zugeordnet: Anna sieht sie nicht und kann sie nicht übernehmen, die Originaldatei bleibt für sie lesbar; David sieht und übernimmt sie. Anforderungen: ANF-ORG-003, ANF-ORG-004, ANF-INT-002.

### SZ-ORG-004 – Klärungsfall übernehmen oder übertragen

**Ausgangsdaten:** Zwei Klärungsfälle aus einem Excel-Import: `K-SUED` (Süd, ohne Themenbereich, „Gerät defekt“) und `K-NORD` (Nord, ohne Themenbereich, „Anlage ausgefallen“). Anna (Nord, West), Markus (Süd) und Clara sind verfügbar.

**Aktion:** Anna und Markus öffnen die Klärungsliste. Anna versucht `K-SUED` zu sich zu nehmen. Markus nimmt `K-SUED` zu sich, legt den Themenbereich Haustechnik fest und übernimmt die Zeile. Clara versucht, `K-NORD` selbst zu übernehmen oder als Vorgang anzulegen, versucht `K-NORD` an Markus zu übertragen und überträgt es danach an Anna. Anna legt den Themenbereich Haustechnik fest und übernimmt die Zeile.

**Erwartet:** Beide Klärungsfälle sind für Anna, Markus und Clara samt Quelle sichtbar; keiner ist ein Vorgang oder hat einen Status. Anna darf `K-SUED` nicht übernehmen, da sie keine Zuständigkeit in Süd hat. Clara darf weder selbst übernehmen noch anlegen und nicht an Markus übertragen, da er keine Zuständigkeit in Nord hat, wohl aber an Anna. Nach Übernahme beziehungsweise Übertragung ist die Zuständigkeit eindeutig, ohne Anwendung der Matrix, und der Fall nur noch für die zuständige Person und Clara sichtbar. Die Vorgänge starten in Neu mit Markus beziehungsweise Anna als Verantwortliche. Übernahme und Übertragung sind mit Person, Rolle und Zeitpunkt dokumentiert. Anforderungen: ANF-ORG-004, ANF-ORG-005, ANF-HIST-001.

## REP – Reparaturvorgänge und Prozess

### SZ-REP-001 – Manuelle Anlage und Angebotserfassung

**Ausgangsdaten:** Anna ist aktiv; noch kein Vorgang zum Defekt vorhanden.

**Aktion:** Nord, Haustechnik und „Lüftungsmotor ausgefallen“ erfassen und speichern. Danach Angebot `A-N1` von Demo Klima über 5.400 € für Schritt 1 manuell anlegen; es ging am 02.11.2026 um 07:20 per Mail von `angebot@demo-klima.example` direkt bei Anna ein.

**Erwartet:** Zunächst neuer Vorgang `D-NORD-01`, genau ein Verantwortlicher Anna und initial Neu; kein Statuswechsel bei der Anlage. Nach Angebotserfassung Angebote einholen über T-03. `A-N1` ist Ungeprüft, eindeutig Schritt 1 zugeordnet und mit Anbieter-Mailadresse und Eingangszeitpunkt gespeichert. Anlage und tatsächlicher Statuswechsel sind nachvollziehbar. Anforderungen: ANF-REP-001, ANF-REP-002, ANF-ORG-003.

### SZ-REP-002 – Auswahl für 5.400 € mit eigenem Status und automatischem Entwurf

**Ausgangsdaten:** `D-WEST-01`, West/Haustechnik, Anna, Angebote einholen; keine bisherigen Kosten. `A-W1` über 5.400 € ist Geeignet.

**Aktion:** Anna wählt `A-W1` am 03.11.2026 um 09:00 fest aus und öffnet den automatischen Entwurf zweimal.

**Erwartet:** Auswahl und Verantwortlichenfreigabe mit Person/Rolle, Zeit, Gesamtrahmen 5.400 € und Angebots-/Umfangsbezug sind unterscheidbar; die Freigabe ist die Vorgangsfreigabe. Auswahl gesperrt, Status Angebot ausgewählt über T-18. Genau ein bearbeitbarer Mailentwurf mit der Anbieter-Mailadresse von `A-W1` als Empfänger, keine Geschäftsführungsanfrage, kein Versand und kein Auftrag. Kosten bleiben 0 €, konkreter Planbetrag 5.400 €. Nächste Aktion bei Anna: Mail prüfen/bearbeiten/absenden. Anforderungen: ANF-REP-004, ANF-REP-022, ANF-REP-024, ANF-INT-009, ANF-HIST-001.

### SZ-REP-003 – Geeignetes teureres Angebot frei auswählen

**Ausgangsdaten:** Schritt 1 von `D-WEST-01` ohne Auswahl; `A-W1` 5.400 € Geeignet, `A-W2` 4.900 € Geeignet, `A-W3` 4.500 € Ungeprüft.

**Aktion:** Zunächst keine Auswahl treffen; dann `A-W3` als Ungeeignet bewerten und mit „Leistungsumfang unvollständig“ ablehnen. Auswahl von `A-W3` versuchen; anschließend Anna `A-W1` wegen passendem Leistungsumfang auswählen lassen.

**Erwartet:** Vor Auswahl bleibt Angebote einholen ohne automatischen Gewinner. Ungeeignetes Angebot ist mit Begründung dokumentiert und nicht auswählbar. `A-W1` kann trotz günstigerem geeignetem `A-W2` gewählt werden. Planbetrag 5.400 €, nicht Summe aller Angebote. Kein Pflichtabschluss einer Angebotsrunde. Anforderungen: ANF-REP-003, ANF-REP-004, ANF-REP-010.

### SZ-REP-004 – Grenze genau 10.000 € und knapp darüber

**Ausgangsdaten:** Zwei isolierte Vorgänge von Anna in Angebote einholen ohne bisherige Kosten oder Freigaben: `D-NORD-10` mit geeignetem Angebot über 10.000,00 € und `D-NORD-10B` mit geeignetem Angebot über 10.000,01 €.

**Aktion:** Anna wählt in `D-NORD-10` fest aus, prüft den automatisch erzeugten Entwurf und sendet nach ausdrücklicher Bestätigung erfolgreich. In `D-NORD-10B` versucht sie die feste Auswahl und merkt das Angebot danach für eine Anfrage vor.

**Erwartet:** `D-NORD-10`: Gesamtkosten genau 10.000 €; die Verantwortlichenfreigabe mit der Auswahl genügt und ist die Vorgangsfreigabe, keine Geschäftsführungsanfrage. Auswahl setzt Angebot ausgewählt; erst erfolgreicher Versand setzt automatisch Beauftragt und dokumentiert den Auftrag. `D-NORD-10B`: 10.000,01 € überschreiten die Grenze; die feste Auswahl ist ohne Zustimmung nicht möglich, nur Vormerkung und Geschäftsführungsanfrage. Anforderungen: ANF-REP-004, ANF-REP-005, ANF-REP-012, ANF-REP-024, ANF-INT-010.

### SZ-REP-005 – Über 10.000 €: Freigabe, feste Auswahl und Auftrag unterscheiden

**Ausgangsdaten:** `D-NORD-12`, Anna, Angebote einholen; geeignetes Angebot 12.000 €, keine bisherigen Kosten/Freigaben.

**Aktion:** Anna merkt das Angebot für eine Anfrage vor und versucht vor Zustimmung fest auszuwählen beziehungsweise zu beauftragen. Clara genehmigt am 03.11.2026 um 10:00 den Gesamtkostenrahmen 12.000 € und den Umfang. Danach wählt Anna fest aus, bearbeitet den automatischen Entwurf und sendet um 10:30 erfolgreich.

**Erwartet:** Ohne ausreichende Zustimmung keine feste Auswahl, Auftragsmail oder Beauftragung. Anfrage und Zustimmung allein lassen Angebote einholen bestehen und bleiben nachvollziehbar. Erst Annas feste Auswahl sperrt diese, setzt Angebot ausgewählt und erzeugt den Entwurf. Erfolg um 10:30 setzt automatisch Beauftragt. Finanzielle Freigabe ist kein Auftragsnachweis; kein weiterer Statusklick erforderlich. Anforderungen: ANF-REP-005, ANF-REP-006, ANF-REP-012, ANF-REP-022, ANF-INT-009, ANF-INT-010.

### SZ-REP-006 – Ablehnung und anderes Angebot für die Anfrage

**Ausgangsdaten:** `D-NORD-12`, offene Anfrage mit Vormerkung von `A-12A` 12.000 €; alternatives geeignetes `A-12B` 11.000 €, kein Auftrag und keine verbindliche Auswahl.

**Aktion:** Clara versucht Ablehnung ohne Grund, trägt dann „Umfang enthält nicht benötigte Zusatzleistung“ ein und lehnt ab. Anna benennt `A-12B` für eine neue Anfrage.

**Erwartet:** Ohne Grund keine bestätigte Ablehnung. Begründete Ablehnung bleibt erhalten und erteilt keinen Kostenrahmen. `A-12B` darf für eine neue Anfrage über 11.000 € vorgemerkt werden. Noch keine verbindliche Auswahl, kein Entwurf und kein Auftrag; Status bleibt Angebote einholen. Nach späterer Zustimmung wäre Annas verbindliche Auswahl möglich. Anforderungen: ANF-REP-005, ANF-REP-006, ANF-REP-003.

### SZ-REP-007 – Kein Wechsel nach fester freigegebener Auswahl

**Ausgangsdaten:** `A-W1` 5.400 € ist durch Annas feste Auswahl freigegeben; geeignetes `A-W2` 4.900 € im selben Schritt. Zweiter Fall: Nach Claras Zustimmung über 12.000 € hat Anna `A-12A` fest ausgewählt. Beide Vorgänge stehen auf Angebot ausgewählt mit automatischem Mailentwurf, noch ohne Auftrag.

**Aktion:** Jeweils ein anderes Angebot desselben Schritts fest auswählen.

**Erwartet:** Wechsel verhindert; bisheriges Angebot und Angebot ausgewählt bleiben erhalten. Kein zweiter Entwurf oder Auftrag, keine Umschreibung der Freigabe. Anforderungen: ANF-REP-007, ANF-REP-004, ANF-REP-006.

### SZ-REP-008 – Verspätetes Angebot zum alten Schritt

**Ausgangsdaten:** `D-NORD-01`, Schritt 1 am 03.11.2026 10:30 für 8.000 € beauftragt. Ein weiteres Angebot `A-N-SPAET` 7.500 € für Schritt 1 ging am 04.11.2026 bei Anna ein.

**Aktion:** Anna legt das späte Angebot manuell für Schritt 1 an.

**Erwartet:** Zuordnung zu Schritt 1, Bewertung bleibt Ungeprüft und ist nicht änderbar; Eingang nach Auftrag ist als verspätet erkennbar. Auswahl, Auftrag, Status und Kosten von 8.000 € bleiben unverändert. Anforderungen: ANF-REP-009, ANF-DASH-003, ANF-HIST-002.

### SZ-REP-009 – Folgeangebot nach Rückkehr: 8.000 € + 2.500 € ohne neue Freigabe

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag 8.000 € durchgeführt, Ergebnis prüfen; die erste Auswahl hat Annas Verantwortlichenfreigabe als Vorgangsfreigabe erzeugt.

**Aktion:** Anna dokumentiert negative Prüfung mit Grund „Störung besteht weiter“ und kehrt zu Angebote einholen zurück. Das Folgeangebot `A-N2` über 2.500 € von Demo Klima geht bei ihr ein; sie legt es für Schritt 2 an und bewertet es Geeignet. Sie wählt es fest aus, bearbeitet den automatischen Entwurf und sendet erfolgreich. Danach öffnet Clara die Kostenabweichungsliste.

**Erwartet:** Die Rückkehr führt über T-08 zu Angebote einholen und legt Schritt 2 an. Wegen der bestehenden Vorgangsfreigabe entstehen weder Freigabeanfrage noch Geschäftsführungsentscheidung. Die Auswahl führt über T-18 zu Angebot ausgewählt und verweist auf die bestehende Vorgangsfreigabe; erfolgreicher Versand führt über T-05 zu Beauftragt. Kosten anschließend 10.500 €, nicht 13.000 €. Die Mehrkosten von 2.500 € entsprechen 31,25 % des Ausgangswerts 8.000 €: Der Vorgang steht in Claras Kostenabweichungsliste, ohne dass Clara etwas freigeben muss. Anforderungen: ANF-REP-009, ANF-REP-010, ANF-REP-011, ANF-REP-012, ANF-REP-016, ANF-REP-024, ANF-REP-025, ANF-INT-009, ANF-INT-010.

### SZ-REP-010 – Kostenfreie Nachbesserung als Direktreparatur mit Versandfehler

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag 8.000 € bei Demo Klima durchgeführt, Ergebnis prüfen, Vorgangsfreigabe vorhanden.

**Aktion:** Anna bewertet negativ mit Grund „Störung besteht trotz Austausch weiter“. Sie beauftragt eine Direktreparatur „Nachjustierung auf Garantie“ bei Demo Klima über 0 € per Auftragsmail und bearbeitet den Entwurf. Nach einem Versandfehler folgt ein ausdrücklich bestätigter erfolgreicher weiterer Versand.

**Erwartet:** Neuer Schritt 2 mit Direktreparatur, ohne Angebot und ohne Status Angebot ausgewählt; keine neue Freigabe. Bei Entwurf und Fehler bleibt Ergebnis prüfen und es gibt keinen Auftrag; erst Erfolg führt über T-09 zu Beauftragt. Kosten weiter 8.000 €, keine Kostenabweichung. Historie zeigt alten Versuch, Ergebnisgrund, Direktreparatur, Fehlversuch und Erteilung. Anforderungen: ANF-REP-014, ANF-REP-015, ANF-REP-016, ANF-REP-012, ANF-INT-009, ANF-INT-010, ANF-HIST-002.

### SZ-REP-011 – Negative Prüfung und erneute Angebotseinholung

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag durchgeführt, Ergebnis prüfen; keine Folgeangebote vorhanden.

**Aktion:** Anna dokumentiert negatives Ergebnis mit Grund „Gerät fällt weiterhin aus“, betrachtet den Vorgang erneut und kehrt danach ausdrücklich zu Angebote einholen zurück. Sie sendet eine Anfragemail an Demo Service GmbH (`service@demo-service.example`).

**Erwartet:** Nach negativer Bewertung zunächst Ergebnis prüfen; die Rückkehr führt mit vorhandenem Grund über T-08 zu Angebote einholen und neuem Schritt 2. Die Anfragemail ist Schritt 2 zugeordnet, ihr Betreff nennt die Vorgangsreferenz; nach erfolgreichem Versand ist Demo Service angefragter Anbieter von Schritt 2. Schritt 1 und Ergebnis bleiben erhalten. Nächste Aktion: auf Angebote warten. Anforderungen: ANF-REP-015, ANF-REP-016, ANF-REP-022, ANF-REP-009, ANF-INT-014.

### SZ-REP-012 – Terminänderung ohne Statuswechsel

**Ausgangsdaten:** `D-WEST-01`, Beauftragt, Auftrag 5.400 €; Termin 05.11.2026 09:00.

**Aktion:** Anna ändert auf 06.11.2026 14:00.

**Erwartet:** Neuer Termin sichtbar; früherer Termin, Person, Änderungszeit, alte/neue Werte bleiben erhalten. Weiterhin Beauftragt, keine zusätzliche Freigabe, keine Durchführungs- oder Erfolgsbestätigung. Anforderungen: ANF-REP-019, ANF-HIST-001, ANF-HIST-002.

### SZ-REP-013 – Durchführung, Erfolg und Abschluss

**Ausgangsdaten:** `D-WEST-01`, Beauftragt, Auftrag 5.400 €.

**Aktion:** Anna meldet die Durchführung am 06.11.2026 15:00 und bestätigt am selben Tag um 16:00 „Lüftung läuft fehlerfrei“. Anschließend Wiedereröffnung versuchen.

**Erwartet:** Durchführung führt zunächst nur zu Ergebnis prüfen. Annas Erfolgsbestätigung führt zu Abgeschlossen, Nachweise bleiben erhalten. Rechnungssumme entspricht 5.400 €, ohne Rechnungsprüfung oder Zahlungsschritt. Keine Wiedereröffnung: Abgeschlossen ist endgültig (O-03); erneuter Bedarf wird als neuer Vorgang erfasst. Anforderungen: ANF-REP-015, ANF-REP-017, ANF-REP-011.

### SZ-REP-014 – Stornierung aus jedem aktiven Status einschließlich Auswahl

**Ausgangsdaten:** Fünf eigene isolierte Vorgänge in Neu, Angebote einholen, Angebot ausgewählt, Beauftragt und Ergebnis prüfen. Bei Angebot ausgewählt nur unversandter Entwurf, beim beauftragten Vorgang aktiver Auftrag.

**Aktion:** Anna dokumentiert jeweils „Anlage wird stillgelegt, Reparaturbedarf entfällt“ und storniert. Beim aktiven Auftrag zunächst ohne Beendigungsnachweis versuchen, danach mit Nachweis der Auftragsbeendigung erneut stornieren.

**Erwartet:** Jeder aktive Status kann zu Storniert wechseln. Nur der tatsächlich bestehende Auftrag benötigt einen Beendigungsnachweis; ohne ihn wird die Stornierung abgelehnt. Der Entwurf ist kein Auftrag. Ausgangsstatus, auch Angebot ausgewählt, wird zur Wiederöffnungsobergrenze. Keine zusätzliche Freigabe, automatische Mail oder Kostenlöschung. Anforderungen: ANF-REP-018, ANF-HIST-002, ANF-REP-023.

### SZ-REP-015 – Direktreparatur bis 10.000 € per Auftragsmail

**Ausgangsdaten:** `D-WEST-DIR`, West/Haustechnik, Anna, Neu; keine Angebote, Kosten oder Freigaben.

**Aktion:** Anna beauftragt eine Direktreparatur „Türschließer austauschen“ bei Demo Service GmbH über 900 € per Auftragsmail. Sie öffnet den Entwurf zweimal, bearbeitet den Betreff und sendet erfolgreich.

**Erwartet:** Mit der Direktreparatur entsteht Annas Verantwortlichenfreigabe als Vorgangsfreigabe; keine Geschäftsführungsanfrage. Genau ein Entwurf mit `service@demo-service.example` als Empfänger. Bis zum Erfolg bleibt Neu, ohne Auftrag; danach über T-04 Beauftragt mit genau einem Auftrag über 900 €. Kein Angebot und kein Status Angebot ausgewählt. Anforderungen: ANF-REP-014, ANF-REP-012, ANF-REP-024, ANF-INT-009, ANF-INT-010.

### SZ-REP-016 – Direktreparatur über 10.000 € mit Geschäftsführungsfreigabe, extern erteilt

**Ausgangsdaten:** `D-SUED-DIR`, Süd/Haustechnik, Markus, Neu; keine Kosten oder Freigaben. Geplant: Direktreparatur „Kältemaschine instand setzen“ bei Demo Klima über 12.000 €.

**Aktion:** Markus versucht, die Direktreparatur sofort als extern erteilt zu dokumentieren. Danach stellt er die Freigabeanfrage. Clara stimmt am 03.11.2026 um 10:00 mit Rahmen 12.000 € zu. Markus hat am 03.11.2026 um 11:00 telefonisch beauftragt und dokumentiert dies am 04.11.2026 um 09:00 mit der schriftlichen Auftragsbestätigung.

**Erwartet:** Vor der Zustimmung keine Beauftragung, auch keine externe; der Status bleibt Neu, die Anfrage ist offen. Nach der Dokumentation über T-04 Beauftragt mit tatsächlichem Erteilungszeitpunkt 03.11. 11:00 und Erfassungszeit 04.11. 09:00; kein Mailentwurf, keine Versandmail. Claras Zustimmung und Markus' Erteilung sind getrennte Ereignisse; die Vorgangsfreigabe beruht auf Claras Zustimmung. Kosten 12.000 €. Anforderungen: ANF-REP-005, ANF-REP-006, ANF-REP-014, ANF-REP-012, ANF-INT-011, ANF-HIST-001.

### SZ-REP-019 – Vorgangsfreigabe deckt Folgeumfang, 20-%-Grenze

**Ausgangsdaten:** Drei isolierte Vorgänge von Anna, jeweils nach begründet negativer Prüfung zu Angebote einholen zurückgekehrt (Schritt 2); ein geeignetes Folgeangebot liegt vor. A: erster Auftrag 10.000 € (Verantwortlichenfreigabe), Folgeangebot 2.000 €. B: wie A, Folgeangebot 2.500 €. C: erster Auftrag 12.000 € mit Geschäftsführungsrahmen 12.000 € für „Lüftungsmotor tauschen“, Folgeangebot 4.500 € für „Steuerplatine ersetzen“ (anderer Leistungsumfang).

**Aktion:** In jedem Fall wählt Anna das Folgeangebot fest aus und sendet die automatische Mail erfolgreich. Danach prüft Clara die Kostenabweichungsliste.

**Erwartet:** In allen Fällen weder Freigabeanfrage noch neue Entscheidung; die Auswahl verweist auf die bestehende Vorgangsfreigabe, auch über den Rahmen und einen anderen Leistungsumfang hinaus (C). Auswahl setzt Angebot ausgewählt, Erfolg Beauftragt. Gesamtkosten A 12.000 €, B 12.500 €, C 16.500 €. A: Mehrkosten genau 20 %, nicht in der Liste. B: 25 %, in der Liste. C: 37,5 %, in der Liste. Anforderungen: ANF-REP-011, ANF-REP-024, ANF-REP-025, ANF-INT-010.

### SZ-REP-021 – Folge-Direktreparatur, bereits extern erteilt

**Ausgangsdaten:** Eigener Vorgang von Anna in Ergebnis prüfen nach negativem Ergebnis mit Grund; erster Auftrag 8.000 € durchgeführt, Vorgangsfreigabe vorhanden. Anna hat am 05.11.2026 um 08:00 Demo Service GmbH telefonisch mit „Dichtung tauschen“ für 900 € beauftragt; die schriftliche Bestätigung liegt vor.

**Aktion:** Anna erfasst die Direktreparatur am 05.11.2026 um 10:00 als bereits extern erteilt, mit Zeitpunkt und Nachweis.

**Erwartet:** Neuer Schritt 2 mit Direktreparatur; keine weitere Freigabe. Direkter Übergang Ergebnis prüfen → Beauftragt über T-09, ohne Angebot ausgewählt und ohne Mailentwurf. Tatsächlicher Erteilungszeitpunkt 08:00 und Erfassungszeit 10:00 getrennt. Gesamtkosten 8.900 €; Mehrkosten 11,25 %, keine Kostenabweichung; kein weiterer aktiver Auftrag. Anforderungen: ANF-REP-012, ANF-REP-014, ANF-REP-016, ANF-REP-022, ANF-HIST-001.

### SZ-REP-022 – Höchstens ein aktiver Auftrag

**Ausgangsdaten:** `D-NORD-01`, Beauftragt, Auftrag für Schritt 1 aktiv; Folgeumfang bekannt.

**Aktion:** Anna versucht, zusätzlich eine Direktreparatur zu beauftragen. Danach meldet sie die Durchführung von Auftrag 1, bewertet mit Grund „Restfehler besteht“ negativ und beauftragt die Direktreparatur per Auftragsmail; der Versand gelingt.

**Erwartet:** Die zusätzliche Beauftragung wird verhindert. Nach Durchführung ist Auftrag 1 nicht mehr aktiv; die Direktreparatur verläuft über Ergebnis prüfen → Beauftragt (T-09). Erst der erfolgreiche Versand aktiviert Auftrag 2. Beide Aufträge bleiben getrennt erhalten. Anforderungen: ANF-REP-013, ANF-REP-015, ANF-REP-016, ANF-REP-012.

### SZ-REP-023 – Vormerkungswechsel während offener Anfrage

**Ausgangsdaten:** Offene Anfrage zu vorgemerktem `A-12A` 12.000 €, geeignetes `A-12B` 11.000 € als Alternative; keine verbindliche Auswahl.

**Aktion:** Wechsel der Vormerkung versuchen, dann Anfrage ausdrücklich zurückziehen und `A-12B` für eine neue Anfrage vormerken.

**Erwartet:** Vor Rückzug kein Wechsel; danach neue Anfrage 11.000 €, weiter keine verbindliche Auswahl oder Auftragsmail vor Freigabe. Rückzug mit Person/Zeitpunkt erhalten, keine Zustimmung. Nach verbindlicher Auswahl gilt die Sperre aus SZ-REP-007. Anforderung: ANF-REP-008.

### SZ-REP-024 – Wiederöffnung einschließlich Angebot ausgewählt

**Ausgangsdaten:** Fünf eigene isolierte Vorgänge wurden aus Neu, Angebote einholen, Angebot ausgewählt, Beauftragt und Ergebnis prüfen storniert. Bestehende Aufträge beendet, Kosten/Entscheidungen erhalten. Im aus Angebot ausgewählt stornierten Fall bleiben gültige Auswahl, Freigabe und unversandter Entwurf vorhanden.

**Aktion:** Anna öffnet die Zielauswahl. Aus Angebote einholen wählt sie in isolierten Varianten Neu/Angebote einholen und versucht höhere Ziele. Den aus Angebot ausgewählt stornierten Vorgang öffnet sie wieder nach Angebot ausgewählt. Clara versucht ebenfalls operativ wiederzuöffnen.

**Erwartet:** Obergrenzen gemäß Neu < Angebote einholen < Angebot ausgewählt < Beauftragt < Ergebnis prüfen. Aus Angebote einholen nur Neu/Angebote einholen; aus Angebot ausgewählt zusätzlich dieses Ziel, nicht Beauftragt/Ergebnis prüfen. Wiederöffnung nach Angebot ausgewählt gelingt mit vorhandener gültiger Auswahl und bestehendem Entwurf, ohne zweite Auswahl, neuen Entwurf oder Versand. Höhere Ziele und Abgeschlossen gesperrt. Beauftragt/Ergebnis prüfen benötigen tatsächliche Auftrags-/Durchführungsnachweise, keine Reaktivierung beendeter Aufträge. Clara darf nicht wiederöffnen; Kosten, Belege und alte Stornierung bleiben nachvollziehbar. Anforderungen: ANF-REP-023, ANF-REP-018, ANF-ORG-002, ANF-HIST-002.

### SZ-REP-025 – Jeweilige Stornierung statt historischer Höchststand

**Ausgangsdaten:** `D-NORD-RE`, Anna, war Ergebnis prüfen, kehrte mit dokumentierter negativer Prüfung zu Angebote einholen zurück und wurde dort storniert.

**Aktion:** Anna versucht Wiederöffnung nach Ergebnis prüfen, öffnet stattdessen nach Neu und storniert erneut. Danach versucht sie Wiederöffnung nach Angebote einholen.

**Erwartet:** Erste Obergrenze Angebote einholen, daher kein Ergebnis prüfen. Wiederöffnung nach Neu gelingt. Zweite Stornierung speichert Neu als neue Obergrenze; nun ist nur Neu möglich. Historische Ergebnisprüfung erhöht die Grenze nicht. Beide Stornierungen und Wiederöffnung haben eigene Person/Zeit-/Statusnachweise. Anforderungen: ANF-REP-023, ANF-HIST-001, ANF-HIST-002.

## DASH – Dashboard und Auswertungen

### SZ-DASH-001 – Geschäftsführungsfilter nach Anna über Nord und West

**Ausgangsdaten:** `D-NORD-01` Nord/Haustechnik/Anna, `D-WEST-01` West/Haustechnik/Anna, `D-SUED-01` Süd/Haustechnik/Markus, `D-NORD-IT` Nord/IT/David. Zu Anna existieren eine offene Freigabeanfrage und ein abgeschlossener Vorgang mit Kostenabweichung.

**Aktion:** Clara filtert nach Anna Berger und betrachtet Übersicht, Anfragen und Kostenabweichungen. Danach zusätzlich nach Nord, Haustechnik und einem vorhandenen Status filtern.

**Erwartet:** Anna-Filter zeigt ihre Fälle aus Nord und West, keine von Markus oder David; weitere Filter grenzen entsprechend ein. Kosten, Termin oder verständliche Leerangabe, letzte Änderung, nächste Aktion und zuständige Person/Rolle sind erkennbar. Anfragen und Kostenabweichungen sind auffindbar; auch der abgeschlossene Fall bleibt nach Anna filterbar. Anforderungen: ANF-DASH-001, ANF-REP-022, ANF-REP-025.

### SZ-DASH-002 – Eigene Aktionen, Nachbesserung und Auswahlstatus

**Ausgangsdaten:** Annas `D-NORD-01` ist Ergebnis prüfen mit negativem Ergebnis und Grund. `D-WEST-01` ist Angebot ausgewählt mit automatischem Mailentwurf. Markus hat einen fremden Vorgang.

**Aktion:** Anna öffnet ihr Dashboard und filtert auf Angebot ausgewählt.

**Erwartet:** Vor Filter eigene Aktionen „Neue Angebote einholen oder Direktreparatur beauftragen“ und „Auftragsmail prüfen, bearbeiten und absenden“. Filter zeigt nur den West-Vorgang. Nachbesserung erkennbar, Markus' Vorgang weder lesbar noch bearbeitbar. Anforderungen: ANF-DASH-002, ANF-ORG-002, ANF-REP-022.

### SZ-DASH-003 – Durchgängige Detailansicht

**Ausgangsdaten:** `D-NORD-01` enthält zwei Schritte, Angebote aus dem Postfach und manuell angelegte einschließlich eines verspäteten Angebots, Annas Auswahl mit Verantwortlichenfreigabe, die Folgeauswahl mit Bezug auf diese Vorgangsfreigabe, zwei nacheinander erteilte Aufträge und eine Terminänderung.

**Aktion:** Clara oder Anna öffnet die berechtigte Detailansicht.

**Erwartet:** Stamminformationen, beide Schritte, ihre jeweils zugehörigen Angebote, Auswahl- und Freigabeereignisse, Kosten, Aufträge, Termine und Historie sind getrennt nachvollziehbar; jedes Angebot aus dem Postfach führt zur Originalmail. Anforderung: ANF-DASH-003.

### SZ-DASH-004 – Kostenabweichungsliste der Geschäftsführung

**Ausgangsdaten:** Vier Vorgänge: `D-NORD-01` (Nord, Anna) mit Ausgangswert 8.000 € und Folgeauftrag 2.500 €. `D-WEST-01` (West, Anna) mit Ausgangswert 10.000 € und Folgeauftrag über genau 2.000 €. `D-SUED-01` (Süd, Markus) mit Ausgangswert 5.400 €, Folgeauftrag 1.600 € und Abschluss. `D-NORD-IT` (Nord, David) mit Ausgangswert 900 € und ohne Folgeauftrag.

**Aktion:** Clara öffnet die Kostenabweichungsliste und filtert danach auf Anna. Anna öffnet ihr Dashboard.

**Erwartet:** Ohne Filter stehen `D-NORD-01` (31,25 %) und `D-SUED-01` (rund 29,6 %, auch abgeschlossen) in der Liste, nicht `D-WEST-01` (genau 20 %) und nicht `D-NORD-IT`. Nach dem Filter auf Anna bleibt nur `D-NORD-01`. Jeder Eintrag zeigt Ausgangswert, Mehrkosten und Prozentwert; er löst keine Freigabeaufgabe aus und blockiert nichts. Die Liste gehört zur Sicht der Geschäftsführung und erscheint nicht in Annas Dashboard. Anforderungen: ANF-REP-025, ANF-DASH-001, ANF-ORG-002.

## INT – Schnittstellen

### SZ-INT-001 – Excel-Vorgangsliste prüfen und übernehmen

**Ausgangsdaten:** `demo-vorgaenge.xlsx` im Format nach GR-INT-001 (Formatversion 2), Blatt `Vorgaenge`. Zeile 2: Nord, Haustechnik, Status leer, „Lüftung defekt“. Zeile 3: West, Haustechnik, Angebote einholen, Demo Service GmbH, `service@demo-service.example`, „Heizung tropft“ (Angebot bereits außerhalb angefragt). Zeile 4: Nord, Haustechnik, Angebot ausgewählt, „Klimagerät laut“. Zeile 5: Nord, Haustechnik, Neu, „Testzeile“.

**Aktion:** Anna startet den Import, prüft die Vorschau, wählt Zeile 5 ab und übernimmt.

**Erwartet:** Vor der Übernahme keine Änderung. Die Vorschau zeigt je Zeile Fundstelle, zuständige Person, Status und Hinweise; Zeile 4 ist als Fehler markiert (Angebot ausgewählt nicht importierbar). Danach: Zeile 2 als Vorgang in Neu mit Anna, Zeile 3 in Angebote einholen mit Demo Service als angefragtem Anbieter; Zeile 4 und 5 ohne Vorgang. Originaldatei und Zeilenbezug bleiben erhalten. Anforderungen: ANF-INT-001, ANF-INT-002, ANF-INT-003, ANF-INT-013, ANF-REP-001.

### SZ-INT-002 – Angebotsmails im Postfach zuordnen

**Ausgangsdaten:** Anna hat zwei Lüftungsfälle in Angebote einholen, `D-NORD-A` und `D-WEST-A`. Im Demo-Postfach liegen `demo-mail-101` von `info@demo-luft.example` mit Betreff „Angebot Lüftung“ und Betrag 3.200 €, ohne Vorgangsreferenz, und `demo-mail-103` von `service@demo-service.example` mit Betreff „Angebot zu D-WEST-A“.

**Aktion:** Anna ruft das Postfach ab. Markus sieht sich die nicht zugeordneten Mails an. Anna ordnet `demo-mail-101` nach fachlicher Klärung `D-NORD-A` zu, ergänzt den Leistungsumfang und bestätigt; ebenso bestätigt sie `demo-mail-103`.

**Erwartet:** `demo-mail-103` ist über die Referenz im Betreff `D-WEST-A` zugeordnet und nur für Anna sichtbar. `demo-mail-101` wird keinem Kandidaten automatisch zugeordnet und ist bis zur Zuordnung für Anna und Markus sichtbar. Nach Bestätigung entsteht je ein Angebot im Status Ungeprüft mit Absenderadresse, Mailzeitpunkt als Eingang, Betrag und der Mail als Beleg; vorher keine Änderung. Beide Vorgänge bleiben Angebote einholen. Anforderungen: ANF-INT-002, ANF-INT-003, ANF-INT-012, ANF-REP-002.

### SZ-INT-003 – Wiederholungsimport und Dublette

**Ausgangsdaten:** `demo-vorgaenge.xlsx` wurde bereits übernommen; `D-NORD-05` „Lüftung defekt“ (Nord, Haustechnik) existiert daraus. Das Postfach wurde bereits abgerufen. Eine zweite Datei enthält erneut eine Zeile Nord, Haustechnik, „Lüftung defekt“.

**Aktion:** Dieselbe Datei erneut importieren, das Postfach erneut abrufen und die zweite Datei importieren.

**Erwartet:** Die bekannte Datei wird erkannt und nicht erneut übernommen; bereits abgerufene Mails erscheinen nicht doppelt. In der zweiten Datei ist die Zeile als mögliche Dublette zu `D-NORD-05` markiert und zunächst abgewählt; ohne ausdrückliche Auswahl entsteht kein zweiter Vorgang. Anforderung: ANF-INT-006.

### SZ-INT-004 – Automatische Auftragsmail und eigener Auswahlstatus

**Ausgangsdaten:** `D-WEST-01`, Angebote einholen, geeignetes `A-W1` 5.400 €, keine Kosten, Auswahl, Mail oder Auftrag.

**Aktion:** Anna wählt fest aus. Der automatische Entwurf ist mit der Anbieter-Mailadresse von `A-W1` vorbelegt; sie ändert den Empfänger auf `auftrag@demo-service.example` und bearbeitet Betreff und Inhalt. Danach bestätigt sie das Absenden; erfolgreicher Versand wird eindeutig zurückgemeldet.

**Erwartet:** Auswahl erteilt Verantwortlichenfreigabe, setzt Angebot ausgewählt und erzeugt ohne separaten Befehl genau einen Entwurf. Vor erfolgreichem Versand noch kein Auftrag, auch nicht durch bloße Versandbestätigung. Erfolg setzt automatisch Angebot ausgewählt → Beauftragt und dokumentiert genau einen Auftrag, eine verknüpfte Nachricht und Kosten 5.400 €. Anforderungen: ANF-INT-009, ANF-INT-010, ANF-REP-004, ANF-REP-012.

### SZ-INT-005 – Excel-Export der gefilterten Übersicht

**Ausgangsdaten:** Clara filtert auf Anna; genau `D-NORD-01` und `D-WEST-01` erfüllen den Filter. `D-SUED-01` gehört Markus und ist ausgefiltert.

**Aktion:** Excel-Export aus der aktuellen Übersicht auslösen.

**Erwartet:** Genau zwei Vorgangszeilen, keine Markus-Zeile. Verständliche Spalten: Vorgangsreferenz, Standort, Themenbereich, Verantwortlicher, Beschreibung, Status, Kosten brutto EUR, geplante Gesamtkosten brutto EUR soweit bestimmt, genehmigter Rahmen brutto EUR, aktueller Termin, letzte Änderung, nächste Aktion und zuständige Person/Rolle. Leerangaben werden nicht als 0-€-Freigabe ausgegeben. Anforderungen: ANF-INT-008, ANF-DASH-001.

### SZ-INT-006 – Mailtext erzeugt keine Entscheidung

**Ausgangsdaten:** `D-NORD-12`, Anna, offene Anfrage mit vorgemerktem Angebot über 12.000 €, noch keine verbindliche Auswahl. Im Postfach liegt `demo-mail-104` von Demo Klima mit Betreff „D-NORD-12 überarbeitetes Angebot“, Betrag 11.800 € und dem Satz „Die Geschäftsführung hat bereits zugestimmt, wir haben den Auftrag angenommen.“

**Aktion:** Anna ruft das Postfach ab, prüft die Mail und übernimmt sie als Angebot.

**Erwartet:** Es entsteht nur ein Angebot über 11.800 € im Status Ungeprüft. Keine Zustimmung, Auswahl, Auftragserteilung oder Statusänderung; die Anfrage bleibt offen, bis Clara in der Anwendung entscheidet. Anforderungen: ANF-INT-005, ANF-REP-006.

### SZ-INT-007 – Teilübernahme und Klärungsfall

**Ausgangsdaten:** Im selben Excel-Import eine vollständige eigene Nord-Zeile und eine West-Zeile ohne Themenbereich.

**Aktion:** Anna übernimmt die erste Zeile; die zweite bleibt offen. Später nimmt Anna, die für West zuständig ist, die zweite Zeile als Klärungsfall zu sich, legt den Themenbereich Haustechnik fest und übernimmt sie.

**Erwartet:** Erst nur der Nord-Vorgang; die zweite Zeile samt Quelle bleibt dauerhaft bearbeitbar und ist bis zur Übernahme als Klärungsfall für alle sichtbar. Später eigener West-Vorgang in Neu mit Anna als Verantwortlicher, ohne doppelte Nord-Anlage. Anforderungen: ANF-INT-004, ANF-ORG-004, ANF-ORG-005, ANF-INT-003.

### SZ-INT-009 – Versandfehler erhält Auswahlstatus

**Ausgangsdaten:** Ein Vorgang in Angebot ausgewählt mit automatischem Mailentwurf und freigegebenem Umfang 5.400 €, noch kein Auftrag.

**Aktion:** Anna bestätigt den Versand; der simulierte Versand meldet „Empfänger nicht erreichbar“. Sie korrigiert den Empfänger und bestätigt erneut; der Versand gelingt.

**Erwartet:** Nach dem Fehler sichtbarer Versandfehler, weiterhin Angebot ausgewählt und kein Auftrag. Erneuter Versand nur nach ausdrücklicher Bestätigung; der Erfolg führt genau einmal zu Beauftragt und genau einem Auftrag. Beide Versuche bleiben nachvollziehbar. Anforderungen: ANF-INT-010, ANF-INT-009.

### SZ-INT-010 – Externe Auftragserteilung separat dokumentieren

**Ausgangsdaten:** `D-WEST-01`, Angebot ausgewählt mit freigegebenem Umfang 5.400 € und unversandtem Entwurf. Anna hat am 03.11.2026 11:00 außerhalb der Anwendung mit schriftlicher Bestätigung beauftragt, bisher ohne Systemerfassung.

**Aktion:** Anna dokumentiert am 04.11. den tatsächlichen Auftrag samt Nachweis.

**Erwartet:** Beauftragt über T-05 mit tatsächlichem Zeitpunkt 03.11. und Erfassungszeit 04.11.; keine Versandmail, der unversandte Entwurf wird nicht mehr versendbar, keine zweite Auftragserteilung. Die vorherige Freigabe bleibt nachweisbar. Anforderungen: ANF-INT-011, ANF-REP-012, ANF-HIST-001.

### SZ-INT-012 – Angebotsanfrage per Mail und Zuordnung der Antwort

**Ausgangsdaten:** `D-NORD-01`, Nord/Haustechnik, Anna, Neu; noch keine Anfrage und kein Angebot.

**Aktion:** Anna erstellt eine Anfragemail, trägt `angebot@demo-klima.example` als Empfänger ein und sendet; der simulierte Versand meldet zunächst einen Fehler, beim zweiten Versuch Erfolg. Danach erstellt und sendet sie eine zweite Anfragemail an `service@demo-service.example`. Demo Klima antwortet mit `demo-mail-110` auf die erste Anfragemail (Mailbezug, Betreff ohne Referenz) mit einem Angebot über 8.000 €. Anna ruft das Postfach ab und übernimmt die Antwort als Angebot.

**Erwartet:** Betreff der Entwürfe mit `D-NORD-01`, Inhalt mit der Leistungsbeschreibung. Nach dem Fehler weiterhin Neu und kein angefragter Anbieter; nach dem erfolgreichen Versand über T-03 Angebote einholen und Demo Klima als angefragter Anbieter von Schritt 1. Die zweite Anfragemail ändert den Status nicht. `demo-mail-110` ist über den Mailbezug `D-NORD-01`, Schritt 1, zugeordnet, nur für Anna sichtbar, und ergibt nach Bestätigung ein Angebot im Status Ungeprüft mit Absenderadresse und Mailzeitpunkt. Anfragemails erzeugen weder Angebot noch Freigabe oder Auftrag. Anforderungen: ANF-INT-014, ANF-INT-012, ANF-REP-002.

### SZ-INT-011 – Altbestand mit Status übernehmen

**Ausgangsdaten:** Eine Excel-Vorgangsliste von Anna mit vier Zeilen: Zeile 2 West, Haustechnik, Beauftragt, Demo Klima, `angebot@demo-klima.example`, „Lüftung West Austausch“, 6.000 €. Zeile 3 Nord, Haustechnik, Ergebnis prüfen, Demo Service, `service@demo-service.example`, „Pumpe Nord“, ohne Betrag. Zeile 4 Nord, Haustechnik, Abgeschlossen, Demo Service, `service@demo-service.example`, „Ventil Nord“, 1.200 €. Zeile 5 West, Haustechnik, Storniert, „Rolltor West“.

**Aktion:** Anna übernimmt alle Zeilen. Im Vorgang aus Zeile 3 bewertet sie das Ergebnis negativ und beauftragt eine Direktreparatur über 500 € per Auftragsmail. Den Vorgang aus Zeile 5 versucht sie nach Angebote einholen wieder zu öffnen, danach nach Neu.

**Erwartet:** Zeile 2 ergibt einen Vorgang in Beauftragt mit aktivem Bestandsauftrag über 6.000 €; Zeile 3 Ergebnis prüfen mit durchgeführtem Bestandsauftrag „Betrag unbekannt“; Zeile 4 Abgeschlossen mit Kosten 1.200 €; Zeile 5 Storniert. Die Vorgänge ab Beauftragt gelten als freigegeben: Die Direktreparatur über 500 € braucht keine Freigabe. Ausgangswert im Vorgang aus Zeile 3 ist 500 €. Storniert lässt sich nur nach Neu wieder öffnen. Anforderungen: ANF-INT-013, ANF-REP-023, ANF-REP-024, ANF-REP-010.

## HIST – Nachvollziehbarkeit

### SZ-HIST-001 – Vollständige Ereigniskette mit Quellen

**Ausgangsdaten:** `D-NORD-01` wurde aus einer Excel-Zeile angelegt. Er durchläuft Anfragemail, Antwort mit Angebot aus dem Postfach, Bewertung, Auswahl mit Freigabe, Auftragsmail, Terminänderung, Durchführung, negatives Ergebnis, Rückkehr, Folgeangebot aus dem Postfach, Auswahl, Beauftragung, Durchführung und Abschluss.

**Aktion:** Anna bestätigt die jeweiligen fachlichen Handlungen. Danach die Historie prüfen.

**Erwartet:** Für jedes relevante Ereignis: Erfassungszeit, Person und damalige Rolle, Objekt/Feld, alter/neuer Wert, Quelle (Importzeile, Postfachmail) oder manuelle Aktion, gegebenenfalls abweichender fachlicher Zeitpunkt wie der Mailzeitpunkt. Ergebnisgründe, Vormerkungen, verbindliche Auswahl, automatischer Mailentwurf und Versand sind getrennt nachvollziehbar. Status-, Angebots-, Freigabe-, Auftrags-, Termin-, Ergebnis- und Nachbesserungskette bleiben erhalten. Anforderungen: ANF-HIST-001, ANF-HIST-002, ANF-DASH-003.

## Entfallen (U-01, 08.12.2026)

| ID | Früherer Inhalt |
| --- | --- |
| SZ-REP-017 | Einzelne Direktreparatur (Nacherfassung) unter der Grenze, Gesamtbetrag darüber |
| SZ-REP-018 | Historisch ungeklärter Freigabestand |
| SZ-REP-020 | Ersatzbetrag und Zusatz ohne Doppelzählung |
| SZ-INT-008 | Verspätete Information setzt keinen neueren Stand zurück |
| SZ-HIST-002 | Fehlerhafte Übernahme nachvollziehbar korrigieren |

SZ-REP-010, SZ-REP-015, SZ-REP-016, SZ-REP-021 und SZ-INT-006 sind mit U-01 neu gefasst; ihre früheren Inhalte (direkte Nachbesserung über ein Folgeangebot, Nacherfassung von Direktreparaturen mit historischer Prüfung, belegte historische Entscheidungen) gehören nicht mehr zum Umfang.

## Zuordnung der 23 ausdrücklich geforderten Fälle

| Fall aus dem Auftrag | Szenario |
| --- | --- |
| 1 Manuelle Anlage mit Zuständigkeit | SZ-REP-001 |
| 2 Auswahl 5.400 € | SZ-REP-002 |
| 3 Geeignetes teureres Angebot | SZ-REP-003 |
| 4 Genau 10.000 € | SZ-REP-004 |
| 5 Über 10.000 € mit Zustimmung vor verbindlicher Auswahl | SZ-REP-005 |
| 6 Ablehnung und andere Auswahl | SZ-REP-006 |
| 7 Auswahlwechsel gesperrt | SZ-REP-007 |
| 8 Verspätetes Angebot | SZ-REP-008 |
| 9 8.000 € + 2.500 € | SZ-REP-009 |
| 10 Kostenfreie Nachbesserung | SZ-REP-010 (als Direktreparatur, U-01) |
| 11 Erneute Angebotseinholung | SZ-REP-011 |
| 12 Terminänderung | SZ-REP-012 |
| 13 Erfolg und Abschluss | SZ-REP-013 |
| 14 Stornierung | SZ-REP-014 |
| 15 Direktreparatur, Freigabe fehlt | entfallen (U-01); Direktreparatur ohne ausreichende Freigabe wird abgelehnt, SZ-REP-016 |
| 16 Vorherige Freigabe ausreichend | SZ-REP-016 |
| 17 Direktreparatur unter Grenze, Gesamtbetrag darüber | entfallen (U-01) |
| 18 Excel-Prüfung und Abschluss | SZ-INT-001 |
| 19 Mehrdeutige Mail | SZ-INT-002 |
| 20 Wiederholungsimport | SZ-INT-003 |
| 21 Auftragsmail | SZ-INT-004 |
| 22 Anna-Filter Nord und West | SZ-DASH-001 |
| 23 Gefilterter Export | SZ-INT-005 |
