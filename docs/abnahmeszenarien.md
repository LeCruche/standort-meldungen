# Fachliche Abnahmeszenarien

Alle Personen, Anbieter, Kennungen, Beträge und Ereignisse sind **Demodaten**. Jeder Ablauf startet isoliert mit seinen angegebenen Ausgangsdaten; ein Szenario verändert nicht die Ausgangsdaten anderer Szenarien. Geldwerte sind brutto in EUR. Zeitangaben beziehen sich auf Europe/Vienna im November 2026. Die Abläufe sind fachliche Prüfbeschreibungen, keine physischen Testdateien.

Gemeinsame Organisation: Matrix im [Fachkontext](fachkontext.md), Geschäftsführung Clara Fink. Anna Berger verantwortet Haustechnik in Nord und West; Markus Leitner Haustechnik in Süd. Demo Klima GmbH und Demo Service GmbH sind fiktive Anbieter. „Freigabe vorhanden“ bedeutet jeweils belegter Zeitpunkt, Person/Rolle, Gesamtkostenrahmen und Angebotsbezug mit Leistungsumfang. Ist für einen Vorgang bereits eine Vorgangsfreigabe vorhanden (GR-REP-023), braucht er für weitere Beauftragungen keine weitere Freigabe.

## ORG – Organisation und Zugriffsrechte

### SZ-ORG-001 – Sichtbare Rollenwahl und Geschäftsführungsrechte

**Ausgangsdaten:** Die sieben Demopersonen einschließlich Clara sind verfügbar; `D-NORD-01` gehört Anna, `D-SUED-01` Markus. Eine Anfrage über 12.000 € ist offen.

**Aktion:** Clara, dann Anna sichtbar auswählen. Clara öffnet beide Vorgänge, entscheidet die Anfrage und versucht Beschreibung, Angebot, Termin, Mailentwurf und Status operativ zu ändern.

**Erwartet:** Clara darf alle Vorgänge lesen und Freigaben bearbeiten; alle operativen Änderungsversuche bleiben ohne Wirkung. Bei Anna sind Name, Rolle und ausschließlich eigene Vorgänge sichtbar. Jede erlaubte Entscheidung ist der gewählten Person/Rolle zugeordnet. Anforderungen: ANF-ORG-001, ANF-ORG-002, ANF-ORG-004.

### SZ-ORG-002 – Fremdes Lesen/Bearbeiten ausgeschlossen und Pflichtangaben

**Ausgangsdaten:** Anna ist aktiv; `D-SUED-01` gehört Markus und hat eine ausschließlich ihm zugeordnete Quelle. Für eine neue eigene Meldung fehlen Standort und Themenbereich.

**Aktion:** Anna sucht den fremden Vorgang in Übersicht und Export, versucht den direkten Aufruf seiner Details, seiner Historie und der nur ihm zugeordneten Quelle sowie eine Änderung und die unvollständige Anlage.

**Erwartet:** Fremder Vorgang weder lesbar noch bearbeitbar oder exportierbar. Kein Zugriff auf Details, Historie und die nur ihm zugeordnete Quelle; keine unvollständige Anlage. Eigene Zuständigkeiten bleiben zugänglich. O-02 ist geklärt. Anforderungen: ANF-ORG-002, ANF-REP-001, ANF-INT-008.

### SZ-ORG-003 – Mailabsender ist nicht Verantwortlicher

**Ausgangsdaten:** Mail von David Kern: „Lüftung Nord defekt“, Standort Nord und Themenbereich Haustechnik eindeutig. Zweite Meldung nennt nur „Süd, Gerät defekt“, der Themenbereich ist nicht erkennbar. Dritte Meldung: „Drucker Nord defekt“, Standort Nord, Themenbereich IT eindeutig, zuständig ist David.

**Aktion:** Vorschläge prüfen; die erste gültige Neuanlage durch die zuständige Anna bestätigen. Die zweite Meldung als Klärungsfall belassen. Anna versucht außerdem, den Vorschlag zur dritten Meldung zu sehen und zu bestätigen.

**Erwartet:** Erste Meldung ergibt einen Vorgang mit Anna, nicht David, als Verantwortlicher. Zweite Meldung erzeugt keinen Vorgang, keinen Status und keine erfundene Zuständigkeit, sondern einen für alle sichtbaren Klärungsfall; Übernahme und Übertragung siehe SZ-ORG-004. Die dritte Meldung ist eindeutig David zugeordnet: Anna sieht den Vorschlag nicht und kann ihn nicht bestätigen, die Originalquelle bleibt für sie lesbar; David sieht und bestätigt ihn. Die dauerhafte Rückstellung mit späterem Teilabschluss wird in SZ-INT-007 geprüft. Anforderungen: ANF-ORG-003, ANF-ORG-004, ANF-INT-002.

### SZ-ORG-004 – Klärungsfall übernehmen oder übertragen

**Ausgangsdaten:** Zwei isolierte Klärungsfälle aus einem Import: `K-SUED` (Standort Süd, Themenbereich nicht erkennbar, „Gerät defekt“) und `K-NORD` (Standort Nord, Themenbereich nicht erkennbar, „Anlage ausgefallen“). Anna (Nord, West), Markus (Süd) und Clara sind verfügbar.

**Aktion:** Anna und Markus öffnen die Klärungsliste. Anna versucht `K-SUED` zu sich zu nehmen. Markus nimmt `K-SUED` zu sich, legt den Themenbereich Haustechnik fest und bestätigt die Anlage. Clara versucht, `K-NORD` selbst zu übernehmen oder als Vorgang anzulegen, versucht `K-NORD` an Markus zu übertragen und überträgt es danach an Anna. Anna legt den Themenbereich Haustechnik fest und bestätigt die Anlage.

**Erwartet:** Beide Klärungsfälle sind für Anna, Markus und Clara samt Quelle sichtbar; keiner ist ein Vorgang oder hat einen Status. Anna darf `K-SUED` nicht übernehmen, da sie keine Zuständigkeit in Süd hat. Clara darf weder selbst übernehmen noch anlegen und nicht an Markus übertragen, da er keine Zuständigkeit in Nord hat, wohl aber an Anna. Nach Übernahme beziehungsweise Übertragung ist die Zuständigkeit eindeutig, ohne Anwendung der Matrix, und der Fall nur noch für die zuständige Person und Clara sichtbar. Die bestätigten Vorgänge starten in Offen mit Markus beziehungsweise Anna als Verantwortliche. Übernahme und Übertragung sind mit Person, Rolle und Zeitpunkt dokumentiert. Anforderungen: ANF-ORG-004, ANF-ORG-005, ANF-HIST-001.

## REP – Reparaturvorgänge und Prozess

### SZ-REP-001 – Manuelle Anlage und Angebotserfassung

**Ausgangsdaten:** Anna ist aktiv; noch kein Vorgang zum Defekt vorhanden.

**Aktion:** Nord, Haustechnik und „Lüftungsmotor ausgefallen“ erfassen und speichern. Danach Angebot `A-N1` von Demo Klima über 5.400 € für Schritt 1 erfassen; es ging per Mail von `angebot@demo-klima.example` ein.

**Erwartet:** Zunächst neuer Vorgang `D-NORD-01`, genau ein Verantwortlicher Anna und initial Offen; kein zusätzlicher Status Neu und kein Übergang Neu → Offen. Nach Angebotserfassung Angebote offen. `A-N1` ist Ungeprüft, eindeutig Schritt 1 zugeordnet und mit der Anbieter-Mailadresse gespeichert. Anlage und tatsächlicher Statuswechsel sind nachvollziehbar. Anforderungen: ANF-REP-001, ANF-REP-002, ANF-ORG-003.

### SZ-REP-002 – Auswahl für 5.400 € mit eigenem Status und automatischem Entwurf

**Ausgangsdaten:** `D-WEST-01`, West/Haustechnik, Anna, Angebote offen; keine bisherigen Kosten. Extern erfasstes `A-W1` über 5.400 € ist Geeignet.

**Aktion:** Anna wählt `A-W1` am 03.11.2026 um 09:00 fest aus und öffnet den automatischen Entwurf zweimal.

**Erwartet:** Auswahl und Verantwortlichenfreigabe mit Person/Rolle, Zeit, Gesamtrahmen 5.400 € und Angebots-/Umfangsbezug sind unterscheidbar; die Freigabe ist die Vorgangsfreigabe. Auswahl gesperrt, Status Angebot ausgewählt über T-18. Genau ein bearbeitbarer Mailentwurf mit der Anbieter-Mailadresse von `A-W1` als Empfänger, keine Geschäftsführungsanfrage, kein Versand und kein Auftrag. Bisherige Auftrags-/Direktkosten bleiben 0 €, konkreter Planbetrag 5.400 €. Nächste Aktion bei Anna: Mail prüfen/bearbeiten/absenden. Anforderungen: ANF-REP-004, ANF-REP-022, ANF-REP-024, ANF-INT-009, ANF-HIST-001.

### SZ-REP-003 – Geeignetes teureres Angebot frei auswählen

**Ausgangsdaten:** Schritt 1 von `D-WEST-01` ohne Auswahl; `A-W1` 5.400 € Geeignet, `A-W2` 4.900 € Geeignet, `A-W3` 4.500 € Ungeprüft.

**Aktion:** Zunächst keine Auswahl treffen; dann `A-W3` als Ungeeignet bewerten und mit „Leistungsumfang unvollständig“ ablehnen. Auswahl von `A-W3` versuchen; anschließend Anna `A-W1` wegen passendem Leistungsumfang auswählen lassen.

**Erwartet:** Vor Auswahl bleiben Angebote offen ohne automatischen Gewinner. Ungeeignetes Angebot ist mit Begründung dokumentiert und nicht auswählbar. `A-W1` kann trotz günstigerem geeignetem `A-W2` gewählt werden. Planbetrag 5.400 €, nicht Summe aller Angebote. Kein Pflichtabschluss einer Angebotsrunde. Anforderungen: ANF-REP-003, ANF-REP-004, ANF-REP-010.

### SZ-REP-004 – Grenze genau 10.000 € und knapp darüber

**Ausgangsdaten:** Zwei isolierte Vorgänge von Anna in Angebote offen ohne bisherige Kosten oder Freigaben: `D-NORD-10` mit geeignetem externen Angebot über 10.000,00 € und `D-NORD-10B` mit geeignetem Angebot über 10.000,01 €.

**Aktion:** Anna wählt in `D-NORD-10` fest aus, prüft den automatisch erzeugten Entwurf und sendet nach ausdrücklicher Bestätigung erfolgreich. In `D-NORD-10B` versucht sie die feste Auswahl und merkt das Angebot danach für eine Anfrage vor.

**Erwartet:** `D-NORD-10`: Gesamtkosten genau 10.000 €; die Verantwortlichenfreigabe mit der Auswahl genügt und ist die Vorgangsfreigabe, keine Geschäftsführungsanfrage. Auswahl setzt Angebot ausgewählt; erst erfolgreicher Versand setzt automatisch Beauftragt und dokumentiert den Auftrag. `D-NORD-10B`: 10.000,01 € überschreiten die Grenze; die feste Auswahl ist ohne Zustimmung nicht möglich, nur Vormerkung und Geschäftsführungsanfrage. Anforderungen: ANF-REP-004, ANF-REP-005, ANF-REP-012, ANF-REP-024, ANF-INT-010.

### SZ-REP-005 – Über 10.000 €: Freigabe, feste Auswahl und Auftrag unterscheiden

**Ausgangsdaten:** `D-NORD-12`, Anna, Angebote offen; geeignetes externes Angebot 12.000 €, keine bisherigen Kosten/Freigaben.

**Aktion:** Anna merkt das Angebot für eine Anfrage vor und versucht vor Zustimmung fest auszuwählen beziehungsweise zu beauftragen. Clara genehmigt am 03.11.2026 um 10:00 den Gesamtkostenrahmen 12.000 € und den Umfang. Danach wählt Anna fest aus, bearbeitet den automatischen Entwurf und sendet um 10:30 erfolgreich.

**Erwartet:** Ohne ausreichende Zustimmung keine feste Auswahl, Auftragsmail oder Beauftragung. Anfrage und Zustimmung allein lassen Angebote offen bestehen und bleiben nachvollziehbar. Erst Annas feste Auswahl sperrt diese, setzt Angebot ausgewählt und erzeugt den Entwurf. Erfolg um 10:30 setzt automatisch Beauftragt. Finanzielle Freigabe ist kein Auftragsnachweis; kein weiterer Statusklick erforderlich. Anforderungen: ANF-REP-005, ANF-REP-006, ANF-REP-012, ANF-REP-022, ANF-INT-009, ANF-INT-010.

### SZ-REP-006 – Ablehnung und anderes Angebot für die Anfrage

**Ausgangsdaten:** `D-NORD-12`, offene Anfrage mit Vormerkung von `A-12A` 12.000 €; alternatives geeignetes `A-12B` 11.000 €, kein Auftrag und keine verbindliche Auswahl.

**Aktion:** Clara versucht Ablehnung ohne Grund, trägt dann „Umfang enthält nicht benötigte Zusatzleistung“ ein und lehnt ab. Anna benennt `A-12B` für eine neue Anfrage; weitere Einholung wäre vorher möglich.

**Erwartet:** Ohne Grund keine bestätigte Ablehnung. Begründete Ablehnung bleibt erhalten und erteilt keinen Kostenrahmen. `A-12B` darf für eine neue Anfrage über 11.000 € vorgemerkt werden. Noch keine gesperrte verbindliche Auswahl und kein Entwurf oder Auftrag; Status bleibt Angebote offen. Nach späterer Zustimmung wäre Annas verbindliche Auswahl möglich. Anforderungen: ANF-REP-005, ANF-REP-006, ANF-REP-003.

### SZ-REP-007 – Kein Wechsel nach fester freigegebener Auswahl

**Ausgangsdaten:** `A-W1` 5.400 € ist durch Annas feste Auswahl freigegeben; geeignetes `A-W2` 4.900 € im selben Schritt. Zweiter Fall: Nach Claras Zustimmung über 12.000 € hat Anna `A-12A` fest ausgewählt. Beide Vorgänge stehen auf Angebot ausgewählt mit automatischem Mailentwurf, noch ohne Auftrag.

**Aktion:** Jeweils ein anderes Angebot desselben Schritts fest auswählen.

**Erwartet:** Wechsel verhindert; bisheriges Angebot und Angebot ausgewählt bleiben erhalten. Kein zweiter Entwurf oder Auftrag, keine Umschreibung der Freigabe. Anforderungen: ANF-REP-007, ANF-REP-004, ANF-REP-006.

### SZ-REP-008 – Verspätetes Angebot zum alten Schritt

**Ausgangsdaten:** `D-NORD-01`, Schritt 1 am 03.11.2026 10:30 für 8.000 € beauftragt. Neues Angebot `A-N-SPAET` 7.500 € trifft am 04.11.2026 ein und nennt eindeutig Schritt 1.

**Aktion:** Das späte Angebot mit seiner Quelle erfassen.

**Erwartet:** Zuordnung zu Schritt 1, Bewertung bleibt Ungeprüft und Eingang nach Auftrag erkennbar. Auswahl, Auftrag, Status und Kosten von 8.000 € bleiben unverändert. Angebot wird nicht als Folgeangebot für Schritt 2 behandelt. Anforderungen: ANF-REP-009, ANF-DASH-003, ANF-HIST-002.

### SZ-REP-009 – Folgeangebot über 10.500 € ohne Angebote offen und ohne neue Freigabe

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag 8.000 € durchgeführt, Ergebnis prüfen; die erste Auswahl hat Annas Verantwortlichenfreigabe als Vorgangsfreigabe erzeugt. Folgeangebot `A-N2` über weitere 2.500 € erreicht Anna extern per Mail.

**Aktion:** Anna dokumentiert negative Prüfung mit Grund „Störung besteht weiter“, bearbeitet direkt Schritt 2, erfasst das Angebot mit Beleg und der Absenderadresse und bewertet es Geeignet. Sie wählt es fest aus, bearbeitet den automatischen Entwurf und sendet erfolgreich. Danach öffnet Clara die Kostenabweichungsliste.

**Erwartet:** Keine automatische Erfassung und kein verpflichtender Wechsel zu Angebote offen. Wegen der bestehenden Vorgangsfreigabe entstehen weder Freigabeanfrage noch Geschäftsführungsentscheidung. Bis zur festen Auswahl bleibt Ergebnis prüfen; die Auswahl führt über T-19 zu Angebot ausgewählt und verweist auf die bestehende Vorgangsfreigabe. Entwurf automatisch, noch kein Auftrag; erfolgreicher Versand führt über T-05 zu Beauftragt. Kosten anschließend 10.500 €, nicht 13.000 €. Die Mehrkosten von 2.500 € entsprechen 31,25 % des Ausgangswerts 8.000 €: Der Vorgang steht in Claras Kostenabweichungsliste, ohne dass Clara etwas freigeben muss. Anforderungen: ANF-REP-009, ANF-REP-010, ANF-REP-011, ANF-REP-012, ANF-REP-016, ANF-REP-024, ANF-REP-025, ANF-INT-009, ANF-INT-010.

### SZ-REP-010 – Direkte kostenfreie Nachbesserung mit Auswahlstatus

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag 8.000 € durchgeführt, Ergebnis prüfen. Externes Nachbesserungsangebot `A-N-GAR` 0 € liegt Anna vor, noch nicht erfasst.

**Aktion:** Anna bewertet negativ mit Grund „Störung besteht trotz Austausch weiter“. Direkt in Schritt 2 erfasst sie das Angebot, bewertet es Geeignet und wählt fest aus. Sie bearbeitet den automatischen Entwurf. Nach bestätigtem Versandfehler folgt ein ausdrücklich bestätigter erfolgreicher weiterer Versand.

**Erwartet:** Kein Wechsel zu Angebote offen erforderlich. Bis zur festen Auswahl Ergebnis prüfen; Auswahl setzt Angebot ausgewählt, sperrt das Angebot und verweist auf die bestehende Vorgangsfreigabe; es entsteht keine neue Freigabe. Kosten weiter 8.000 €, keine Kostenabweichung. Beim Entwurf und Fehler bleibt Angebot ausgewählt; erst Erfolg führt zu Beauftragt. Historie zeigt Ergebnis prüfen → Angebot ausgewählt → Beauftragt, alten Versuch und Ergebnisgrund. Anforderungen: ANF-REP-015, ANF-REP-016, ANF-REP-004, ANF-REP-012, ANF-INT-009, ANF-INT-010, ANF-HIST-002.

### SZ-REP-011 – Negative Prüfung und erneute Angebotseinholung

**Ausgangsdaten:** `D-NORD-01`, erster Auftrag durchgeführt, Ergebnis prüfen; keine Folgeangebote vorhanden.

**Aktion:** Anna dokumentiert negatives Ergebnis mit Grund „Gerät fällt weiterhin aus“, betrachtet den Vorgang erneut und kehrt danach ausdrücklich nach Angebote offen zurück. Sie fordert außerhalb der Plattform neue Angebote für Schritt 2 an.

**Erwartet:** Nach negativer Bewertung zunächst Ergebnis prüfen; Rückkehraktion führt mit vorhandenem Grund zu Angebote offen und neuem Schritt. Angebotseinholung außerhalb der Plattform; später manuelle oder geprüfte Erfassung. Schritt 1 und Ergebnis bleiben erhalten. Anforderungen: ANF-REP-015, ANF-REP-016, ANF-REP-022, ANF-REP-009.

### SZ-REP-012 – Terminänderung ohne Statuswechsel

**Ausgangsdaten:** `D-WEST-01`, Beauftragt, Auftrag 5.400 €; Termin 05.11.2026 09:00.

**Aktion:** Anna ändert auf 06.11.2026 14:00.

**Erwartet:** Neuer Termin sichtbar; früherer Termin, Person, Änderungszeit, alte/neue Werte bleiben erhalten. Weiterhin Beauftragt, keine zusätzliche Freigabe, keine Durchführungs- oder Erfolgsbestätigung. Anforderungen: ANF-REP-019, ANF-HIST-001, ANF-HIST-002.

### SZ-REP-013 – Durchführung, Erfolg und Abschluss

**Ausgangsdaten:** `D-WEST-01`, Beauftragt, Auftrag 5.400 €.

**Aktion:** Durchführung am 06.11.2026 15:00 melden und geprüft übernehmen. Anna bestätigt am selben Tag um 16:00 „Lüftung läuft fehlerfrei“. Anschließend Wiedereröffnung versuchen.

**Erwartet:** Durchführung führt zunächst nur zu Ergebnis prüfen. Annas Erfolgsbestätigung führt zu Abgeschlossen, Nachweise bleiben erhalten. Rechnungssumme entspricht 5.400 €, ohne Rechnungsprüfung oder Zahlungsschritt. Keine Wiedereröffnung: Abgeschlossen ist endgültig (O-03); erneuter Bedarf wird als neuer Vorgang erfasst. Anforderungen: ANF-REP-015, ANF-REP-017, ANF-REP-011.

### SZ-REP-014 – Stornierung aus jedem aktiven Status einschließlich Auswahl

**Ausgangsdaten:** Fünf eigene isolierte Vorgänge in Offen, Angebote offen, Angebot ausgewählt, Beauftragt und Ergebnis prüfen. Bei Angebot ausgewählt nur unversandter Entwurf, beim beauftragten Vorgang aktiver Auftrag.

**Aktion:** Anna dokumentiert jeweils „Anlage wird stillgelegt, Reparaturbedarf entfällt“ und storniert. Beim aktiven Auftrag zunächst ohne Beendigungsnachweis versuchen, danach bestätigte Auftragsbeendigung dokumentieren und erneut stornieren.

**Erwartet:** Jeder aktive Status kann zu Storniert wechseln. Nur der tatsächlich bestehende Auftrag benötigt dokumentierte Beendigung; der Entwurf ist kein Auftrag. Ausgangsstatus, auch Angebot ausgewählt, wird zur Wiederöffnungsobergrenze. Keine zusätzliche Freigabe, automatische Mail oder Kostenlöschung. Wiederöffnung siehe SZ-REP-024 und SZ-REP-025; Stornierungsbegründung ist Demoinhalt, kein zusätzliches Pflichtformular. Anforderungen: ANF-REP-018, ANF-HIST-002, ANF-REP-023.

### SZ-REP-015 – Direktreparatur ohne erforderliche vorherige Freigabe

**Ausgangsdaten:** Neuer Bedarf Nord/Haustechnik; nachweisbare Veranlassung 02.11.2026 09:00, Durchführung 03.11.2026, Kosten 12.000 €. Aus den vollständig geprüften Belegen ergibt sich: keine vorherige Geschäftsführungsfreigabe.

**Aktion:** Anna erfasst am 04.11.2026 die Direktreparatur `DR-N12`, prüft den Erfolg und schließt ab.

**Erwartet:** Zunächst Ergebnis prüfen, Direktkosten 12.000 €, kein Auftrag und keine nachträgliche Freigabe/Kostenbestätigung. Belegter Ausnahmefall bei Anna für 02.11.2026, auch nach Abschluss sichtbar. Eine später erteilte Freigabe für einen anderen künftigen Umfang beseitigt den Eintrag nicht. Anforderungen: ANF-REP-014, ANF-REP-020, ANF-REP-021, ANF-REP-017.

### SZ-REP-016 – Ausreichende vorherige Freigabe bei über 10.000 €

**Ausgangsdaten:** Wie SZ-REP-015, aber nachgewiesene Zustimmung Claras am 02.11.2026 08:00 über 13.000 € für genau diese Reparatur. Veranlassung 09:00, Kosten 12.000 €.

**Aktion:** Anna erfasst die ausgeführte Direktreparatur und den authentischen früheren Freigabebeleg am 04.11.2026.

**Erwartet:** Ergebnis prüfen und Kosten 12.000 €, aber kein Eintrag als fehlende Freigabe. Die Erfassung des früheren Belegs ist keine nachträgliche Freigabe. Entscheidungszeit 02.11. 08:00 und Erfassungszeit 04.11. sind getrennt erkennbar. Anforderungen: ANF-REP-014, ANF-REP-020, ANF-HIST-001.

### SZ-REP-017 – Einzelne Direktreparatur unter der Grenze, Gesamtbetrag darüber

**Ausgangsdaten:** Zwei isolierte Fälle, jeweils Nord/Haustechnik, Anna. A: Ein Vorgang enthält eine am 02.11.2026 durchgeführte Direktreparatur über 8.000 € ohne Auftrag und ohne Freigabe, also ohne Vorgangsfreigabe. B: `D-NORD-01` mit erstem durchgeführtem Auftrag 8.000 € und damit bestehender Vorgangsfreigabe. In beiden Fällen wurde am 05.11.2026 09:00 ohne erfassten Folgeauftrag eine zweite Reparatur für zusätzliche 2.500 € veranlasst und um 12:00 durchgeführt; nachweislich lag keine passende Geschäftsführungsfreigabe vor.

**Aktion:** Anna erfasst Schritt 2 jeweils als Direktreparatur mit beiden Zeitpunkten und Kosten.

**Erwartet:** Beide Male Ergebnis prüfen, kein künstlicher Auftrag und keine nachträgliche Genehmigungsaufgabe. A: Vorgangsgesamtbetrag bei der zweiten Veranlassung 10.500 € ohne Vorgangsfreigabe; Ausnahmelisteneintrag trotz Einzelbetrag 2.500 €. B: bestehende Vorgangsfreigabe, daher kein Ausnahmelisteneintrag; die Mehrkosten von 2.500 € (31,25 %) erscheinen in der Kostenabweichungsliste. Anforderungen: ANF-REP-010, ANF-REP-014, ANF-REP-020, ANF-REP-025.

### SZ-REP-018 – Historisch ungeklärter Freigabestand

**Ausgangsdaten:** Direktreparatur 12.000 € nachweislich durchgeführt; die Meldung nennt keinen verlässlichen Veranlassungszeitpunkt. Eine nicht belegte Mail behauptet „Die Geschäftsführung hat zugestimmt“.

**Aktion:** Anna erfasst die verfügbaren Fakten und bestätigt nach Prüfung den Reparaturerfolg.

**Erwartet:** Historische Prüfung sichtbar ungeklärt mit fehlendem Zeit-/Freigabenachweis; weder als sicher fehlend noch als sicher freigegeben dargestellt. Kein automatischer Freigabeentscheid aus dem Mailtext. Abschluss bleibt möglich. Anforderungen: ANF-REP-014, ANF-REP-021, ANF-INT-005.

### SZ-REP-019 – Vorgangsfreigabe deckt Folgeumfang, 20-%-Grenze

**Ausgangsdaten:** Drei isolierte Vorgänge von Anna, jeweils nach begründet negativer Prüfung in Ergebnis prüfen, erster Schritt durchgeführt; ein geeignetes externes Folgeangebot liegt vor. A: erster Auftrag 10.000 € (Verantwortlichenfreigabe), Folgeangebot 2.000 €. B: wie A, Folgeangebot 2.500 €. C: erster Auftrag 12.000 € mit Geschäftsführungsrahmen 12.000 € für „Lüftungsmotor tauschen“, Folgeangebot 4.500 € für „Steuerplatine ersetzen“ (anderer Leistungsumfang).

**Aktion:** In jedem Fall wählt Anna das Folgeangebot fest aus und sendet die automatische Mail erfolgreich. Danach prüft Clara die Kostenabweichungsliste.

**Erwartet:** In allen Fällen weder Freigabeanfrage noch neue Entscheidung; die Auswahl verweist auf die bestehende Vorgangsfreigabe, auch über den Rahmen und einen anderen Leistungsumfang hinaus (C). Auswahl setzt Angebot ausgewählt, Erfolg Beauftragt. Gesamtkosten A 12.000 €, B 12.500 €, C 16.500 €. A: Mehrkosten genau 20 %, nicht in der Liste. B: 25 %, in der Liste. C: 37,5 %, in der Liste. Anforderungen: ANF-REP-011, ANF-REP-024, ANF-REP-025, ANF-INT-010.

### SZ-REP-020 – Ersatzbetrag und Zusatz ohne Doppelzählung

**Ausgangsdaten:** Ein Auftrag mit bestehender Vorgangsfreigabe hat den bisherigen Beitrag 8.000 €. Ein geprüfter Beleg korrigiert einen Erfassungsfehler auf tatsächlich beauftragte 8.700 €; Leistungsidentität und fachlicher Zeitpunkt sind eindeutig. Alternativ liegt statt der Korrektur ein echter Zusatzauftrag über 700 € vor.

**Aktion:** Im ersten Fall den Betrag nachvollziehbar als Ersatz ändern; im zweiten Fall den neuen Zusatz separat als Zusatz erfassen. Den jeweiligen Kostenstand prüfen und dieselbe Meldung erneut importieren.

**Erwartet:** Ersatzfall: ein Beitrag 8.700 €, Historie 8.000 € → 8.700 €, keine zusätzliche Beauftragung durch die Korrektur. Zusatzfall: 8.000 € + 700 € = 8.700 €, eigener Kosten-/Leistungsbezug. In beiden Fällen keine weitere Freigabe, weil die Vorgangsfreigabe besteht; Mehrkosten 700 € = 8,75 %, keine Kostenabweichung. Nie 16.700 €, kein zweiter Beitrag durch Wiederholungsimport. Ersatz oder Zusatz wählt die Person ausdrücklich; das System leitet es nicht aus ähnlichem Text ab. Anforderungen: ANF-REP-010, ANF-REP-011, ANF-INT-006, ANF-HIST-003.

### SZ-REP-021 – Direkte Beauftragung ohne Angebot

**Ausgangsdaten:** A: `D-WEST-DIR`, Offen, Anna, keine Angebote oder bisherigen Kosten; bestimmter Umfang „Türschließer austauschen“ 900 €. B: Eigener Vorgang in Ergebnis prüfen nach negativem Ergebnis mit Grund, erster Auftrag 8.000 € durchgeführt (bestehende Vorgangsfreigabe); bestimmter Folgeumfang 900 € ohne Angebot.

**Aktion:** Anna dokumentiert in A ausdrücklich ihre finanzielle Freigabe für den Umfang und in beiden Fällen die tatsächliche externe Auftragserteilung mit Zeitpunkt/Nachweis. In B nutzt sie einen neuen Reparaturschritt und braucht wegen der bestehenden Vorgangsfreigabe keine weitere Freigabe.

**Erwartet:** Ohne Angebotsauswahl kein künstliches Angebot ausgewählt und kein automatisch aus einer Auswahl erzeugter Mailentwurf. Direkter Übergang Offen → Beauftragt über T-04 beziehungsweise Ergebnis prüfen → Beauftragt über T-09. Kosten 900 € in A, Gesamtkosten 8.900 € in B; kein weiterer aktiver Auftrag. Freigabe und tatsächliche Erteilung sind getrennte Ereignisse, bloße Zustimmung oder Terminmeldung reicht nicht. Anforderungen: ANF-REP-012, ANF-REP-022, ANF-HIST-001.

### SZ-REP-022 – Höchstens ein aktiver Auftrag beim Folgeangebot

**Ausgangsdaten:** `D-NORD-01`, Auftrag für Schritt 1 aktiv; Folgeumfang bekannt.

**Aktion:** Anna versucht zweiten Auftrag gleichzeitig zu aktivieren. Danach wird Durchführung von Auftrag 1 gemeldet; Anna bewertet mit Grund „Restfehler besteht“ negativ. Ohne Wechsel zu Angebote offen erfasst sie ein geeignetes Folgeangebot für einen neuen Schritt, wählt es, gedeckt durch die bestehende Vorgangsfreigabe, fest aus und versendet die automatische Mail erfolgreich.

**Erwartet:** Gleichzeitige Aktivierung verhindert. Nach Durchführung Auftrag 1 nicht mehr aktiv; Folgeangebot verläuft über Ergebnis prüfen → Angebot ausgewählt → Beauftragt. Auswahlstatus erzeugt noch keinen aktiven Auftrag, erst erfolgreiche Erteilung aktiviert Auftrag 2. Beide Aufträge bleiben getrennt erhalten. Anforderungen: ANF-REP-013, ANF-REP-015, ANF-REP-016, ANF-REP-012.

### SZ-REP-023 – Vormerkungswechsel während offener Anfrage

**Ausgangsdaten:** Offene Anfrage zu vorgemerktem `A-12A` 12.000 €, geeignetes `A-12B` 11.000 € als Alternative; keine verbindliche Auswahl.

**Aktion:** Wechsel der Vormerkung versuchen, dann Anfrage ausdrücklich zurückziehen und `A-12B` für eine neue Anfrage vormerken.

**Erwartet:** Vor Rückzug kein Wechsel; danach neue Anfrage 11.000 €, weiter keine verbindliche Auswahl oder Auftragsmail vor Freigabe. Rückzug mit Person/Zeitpunkt erhalten, keine Zustimmung. Nach verbindlicher Auswahl gilt die Sperre aus SZ-REP-007. Anforderung: ANF-REP-008.

### SZ-REP-024 – Wiederöffnung einschließlich Angebot ausgewählt

**Ausgangsdaten:** Fünf eigene isolierte Vorgänge wurden aus Offen, Angebote offen, Angebot ausgewählt, Beauftragt und Ergebnis prüfen storniert. Bestehende Aufträge beendet, Kosten/Entscheidungen erhalten. Im aus Angebot ausgewählt stornierten Fall bleiben gültige Auswahl, Freigabe und unversandter Entwurf vorhanden.

**Aktion:** Anna öffnet die Zielauswahl. Aus Angebote offen wählt sie in isolierten Varianten Offen/Angebote offen und versucht höhere Ziele. Den aus Angebot ausgewählt stornierten Vorgang öffnet sie wieder nach Angebot ausgewählt. Clara versucht ebenfalls operativ wiederzuöffnen.

**Erwartet:** Obergrenzen gemäß Offen < Angebote offen < Angebot ausgewählt < Beauftragt < Ergebnis prüfen. Aus Angebote offen nur Offen/Angebote offen; aus Angebot ausgewählt zusätzlich dieses Ziel, nicht Beauftragt/Ergebnis prüfen. Wiederöffnung nach Angebot ausgewählt gelingt mit vorhandener gültiger Auswahl und bestehendem Entwurf, ohne zweite Auswahl, neuen Entwurf oder Versand. Höhere Ziele und Abgeschlossen gesperrt. Beauftragt/Ergebnis prüfen benötigen tatsächliche Auftrags-/Durchführungsnachweise, keine Reaktivierung beendeter Aufträge. Clara darf nicht wiederöffnen; Kosten, Belege und alte Stornierung bleiben nachvollziehbar. Anforderungen: ANF-REP-023, ANF-REP-018, ANF-ORG-002, ANF-HIST-002.

### SZ-REP-025 – Jeweilige Stornierung statt historischer Höchststand

**Ausgangsdaten:** `D-NORD-RE`, Anna, war Ergebnis prüfen, kehrte mit dokumentierter negativer Prüfung nach Angebote offen zurück und wurde dort storniert.

**Aktion:** Anna versucht Wiederöffnung nach Ergebnis prüfen, öffnet stattdessen nach Offen und storniert erneut. Danach versucht sie Wiederöffnung nach Angebote offen.

**Erwartet:** Erste Obergrenze Angebote offen, daher kein Ergebnis prüfen. Wiederöffnung nach Offen gelingt. Zweite Stornierung speichert Offen als neue Obergrenze; nun ist nur Offen möglich. Historische Ergebnisprüfung erhöht die Grenze nicht. Beide Stornierungen und Wiederöffnung haben eigene Person/Zeit-/Statusnachweise. Anforderungen: ANF-REP-023, ANF-HIST-001, ANF-HIST-002.

## DASH – Dashboard und Auswertungen

### SZ-DASH-001 – Geschäftsführungsfilter nach Anna über Nord und West

**Ausgangsdaten:** `D-NORD-01` Nord/Haustechnik/Anna, `D-WEST-01` West/Haustechnik/Anna, `D-SUED-01` Süd/Haustechnik/Markus, `D-NORD-IT` Nord/IT/David. Zu Anna existieren eine offene Freigabe und eine abgeschlossene Direktreparatur mit belegter Freigabeausnahme.

**Aktion:** Clara filtert nach Anna Berger und betrachtet Übersicht, Anfragen und Ausnahmeliste. Danach zusätzlich nach Nord, Haustechnik und einem vorhandenen Status filtern.

**Erwartet:** Anna-Filter zeigt ihre Fälle aus Nord und West, keine von Markus oder David; weitere Filter grenzen entsprechend ein. Kosten, Termin oder verständliche Leerangabe, letzte Änderung, nächste Aktion und zuständige Person/Rolle sind erkennbar. Anfragen und historische Ausnahmen sind auffindbar; auch der abgeschlossene Ausnahmefall bleibt nach Anna filterbar. Anforderungen: ANF-DASH-001, ANF-REP-021, ANF-REP-022.

### SZ-DASH-002 – Eigene Aktionen, Nachbesserung und Auswahlstatus

**Ausgangsdaten:** Annas `D-NORD-01` ist Ergebnis prüfen mit negativem Ergebnis und Grund. `D-WEST-01` ist Angebot ausgewählt mit automatischem Mailentwurf. Markus hat einen fremden Vorgang.

**Aktion:** Anna öffnet ihr Dashboard und filtert auf Angebot ausgewählt.

**Erwartet:** Vor Filter eigene Aktionen „Folgeangebot bearbeiten/auswählen oder zu Angebote offen zurückkehren“ und „Auftragsmail prüfen, bearbeiten und absenden“. Filter zeigt nur den West-Vorgang im neuen Status. Nachbesserung erkennbar, Markus' Vorgang weder lesbar noch bearbeitbar. Anforderungen: ANF-DASH-002, ANF-ORG-002, ANF-REP-022.

### SZ-DASH-003 – Durchgängige Detailansicht

**Ausgangsdaten:** `D-NORD-01` enthält zwei Schritte, Angebote einschließlich verspätetem Angebot, Annas Auswahl mit Verantwortlichenfreigabe, die Folgeauswahl mit Bezug auf diese Vorgangsfreigabe, zwei nacheinander erteilte Aufträge, Terminänderung und Quellenbelege.

**Aktion:** Clara oder Anna öffnet die berechtigte Detailansicht.

**Erwartet:** Stamminformationen, beide Schritte, ihre jeweils zugehörigen Angebote, Auswahl-/Freigabeereignisse, Kosten, Aufträge, Termine und Historie sind getrennt nachvollziehbar; jeder importierte Beleg führt zur konkreten Meldungsfundstelle. Anforderung: ANF-DASH-003.

### SZ-DASH-004 – Kostenabweichungsliste der Geschäftsführung

**Ausgangsdaten:** Vier Vorgänge: `D-NORD-01` (Nord, Anna) mit Ausgangswert 8.000 € und Folgeauftrag 2.500 €. `D-WEST-01` (West, Anna) mit Ausgangswert 10.000 € und Mehrkosten von genau 2.000 €. `D-SUED-01` (Süd, Markus) mit Ausgangswert 5.400 €, Betragskorrektur auf 7.000 € und Abschluss. `D-NORD-IT` (Nord, David) mit Ausgangswert 900 € und ohne Mehrkosten.

**Aktion:** Clara öffnet die Kostenabweichungsliste und filtert danach auf Anna. Anna öffnet ihr Dashboard.

**Erwartet:** Ohne Filter stehen `D-NORD-01` (31,25 %) und `D-SUED-01` (rund 29,6 %, auch abgeschlossen) in der Liste, nicht `D-WEST-01` (genau 20 %) und nicht `D-NORD-IT`. Nach dem Filter auf Anna bleibt nur `D-NORD-01`. Jeder Eintrag zeigt Ausgangswert, Mehrkosten und Prozentwert; er löst keine Freigabeaufgabe aus und blockiert nichts. Die Liste gehört zur Sicht der Geschäftsführung und erscheint nicht in Annas Dashboard. Anforderungen: ANF-REP-025, ANF-DASH-001, ANF-ORG-002.

## INT – Schnittstellen

### SZ-INT-001 – Excel prüfen, korrigieren und abschließen

**Ausgangsdaten:** Format nach GR-INT-001 (Formatversion 1). `demo-meldungen.xlsx`, Blatt `Meldungen`, Zeile 2: Referenz `X-001`, Nord, Haustechnik, Beschreibung „Lüftung defekt“. Zeile 3: Terminänderung für einen Anna-Auftrag mit Vorgangs-/Schrittreferenz, `Feld` = Termin und `Neuer_Wert` = 05.11.2026 14:00, versehentlich 05.11. statt 06.11. Zeile 4: unerwünschte Beschreibungsänderung an einem eigenen Vorgang.

**Aktion:** Anna startet Import auf Abruf, prüft jede Fundstelle, korrigiert den Termin auf 06.11.2026 14:00, wählt Zeile 4 ab und betätigt „Einlesen abschließen“.

**Erwartet:** Vor Abschluss keine Änderung. Prüfscreen zeigt Ziel/Feld, alte/neue Werte, Hinweise und Auswahl. Danach gültige Neuanlage mit Anna in Offen, korrigierter Termin am zugehörigen Auftrag und unveränderte Beschreibung aus Zeile 4. Originaldatei und Zeilen-/Spaltenbezug bleiben erhalten. Anforderungen: ANF-INT-001, ANF-INT-002, ANF-INT-003, ANF-REP-001, ANF-REP-019.

### SZ-INT-002 – Mail mit mehrdeutiger Zuordnung

**Ausgangsdaten:** Anna hat zwei offene Lüftungsfälle `D-NORD-A` und `D-WEST-A`. Mail `demo-mail-101` enthält nur „Die Lüftung ist wieder laut“, keine eindeutige Vorgangsreferenz.

**Aktion:** Mailabruf starten, Kandidaten prüfen und nach fachlicher Klärung ausdrücklich `D-WEST-A` zuordnen; als beschreibende Ergänzung bestätigen.

**Erwartet:** Keine automatische Auswahl eines Kandidaten. Mailkennung/Absatz, Kandidaten und Prüfhinweis sichtbar; vor Klärung keine Änderung. Nur der bestätigte West-Vorgang erhält die Ergänzung, ohne Erfolgs-/Auftrags-/Freigabeereignis aus dem bloßen Text. Anforderungen: ANF-INT-001, ANF-INT-002, ANF-INT-003, ANF-INT-005.

### SZ-INT-003 – Wiederholungsimport und kanalübergreifende Dublette

**Ausgangsdaten:** Kostenmeldung `K-001` über Direktkosten 2.500 € wurde aus Excel bestätigt; genau ein Kostenbeitrag und sein fachlicher Historiennachweis existieren. Derselbe Inhalt steht in Mail `demo-mail-102`.

**Aktion:** Dieselbe Excel-Datei erneut importieren; danach Mail abrufen und die markierte mögliche Dublette als identische Information bestätigen.

**Erwartet:** Wiederholung wird erkannt, kanalübergreifende Dublette ist prüfbar. Weiterhin ein Kostenbeitrag 2.500 € und kein zweiter identischer fachlicher Historieneintrag. Der neue Importlauf und die Dublettenprüfung dürfen nachvollziehbar sein. Anforderungen: ANF-INT-006, ANF-HIST-003.

### SZ-INT-004 – Automatische Auftragsmail und eigener Auswahlstatus

**Ausgangsdaten:** `D-WEST-01`, Angebote offen, geeignetes `A-W1` 5.400 €, keine Kosten, Auswahl, Mail oder Auftrag.

**Aktion:** Anna wählt fest aus. Der automatische Entwurf ist mit der Anbieter-Mailadresse von `A-W1` vorbelegt; sie ändert den Empfänger auf `auftrag@demo-service.example` und bearbeitet Betreff und Inhalt. Danach bestätigt sie das Absenden; erfolgreicher Versand wird eindeutig zurückgemeldet.

**Erwartet:** Auswahl erteilt Verantwortlichenfreigabe, setzt Angebot ausgewählt und erzeugt ohne separaten Befehl genau einen Entwurf. Vor erfolgreichem Versand noch kein Auftrag, auch nicht durch bloße Versandbestätigung. Erfolgsnachweis setzt automatisch Angebot ausgewählt → Beauftragt und dokumentiert genau einen Auftrag, eine verknüpfte Nachricht und Kosten 5.400 €. Anforderungen: ANF-INT-009, ANF-INT-010, ANF-REP-004, ANF-REP-012.

### SZ-INT-005 – Excel-Export der gefilterten Übersicht

**Ausgangsdaten:** Clara filtert auf Anna; genau `D-NORD-01` und `D-WEST-01` erfüllen den Filter. `D-SUED-01` gehört Markus und ist ausgefiltert.

**Aktion:** Excel-Export aus der aktuellen Übersicht auslösen.

**Erwartet:** Genau zwei Vorgangszeilen, keine Markus-Zeile. Verständliche Spalten: Vorgangsreferenz, Standort, Themenbereich, Verantwortlicher, Beschreibung, Status, bisherige Kosten brutto EUR, geplante Gesamtkosten brutto EUR soweit bestimmt, genehmigter Rahmen brutto EUR, aktueller Termin, letzte Änderung, nächste Aktion und zuständige Person/Rolle. Leerangaben werden nicht als 0-€-Freigabe ausgegeben. Anforderungen: ANF-INT-008, ANF-DASH-001.

### SZ-INT-006 – Behauptete und belegte Entscheidungen unterscheiden

**Ausgangsdaten:** Anna hat ein für die offene Anfrage vorgemerktes geeignetes Angebot 12.000 €, noch keine verbindliche Auswahl. Dienstleistermail behauptet „Die Geschäftsführung hat zugestimmt“. In einer zweiten isolierten Variante liegt Claras authentische, eindeutig zugeordnete Zustimmung mit Rahmen, Umfang und tatsächlichem Zeitpunkt vor.

**Aktion:** Anna prüft erst die bloße Behauptung, dann in der zweiten Variante Person/Rolle, Inhalt, Bezug und Zeitpunkt des Nachweises und bestätigt die belegte historische Erklärung. Analog unbelegte Meldungen zu Annahme, Auftrag und Erfolg prüfen.

**Erwartet:** Bloße Behauptungen erzeugen keine Auswahl, Freigabe, Erteilung oder Erfolgsbestätigung. Geprüfte eindeutige Erklärung Claras kann als tatsächlich erteilte Freigabe mit Quelle erfasst werden, erzeugt selbst aber keine verbindliche Auswahl, Auftragsmail oder Beauftragung. Erst Annas anschließende feste Auswahl setzt Angebot ausgewählt und erzeugt den Entwurf. Anforderungen: ANF-INT-005, ANF-REP-006, ANF-HIST-001.

### SZ-INT-007 – Teilübernahme und Rückstellung

**Ausgangsdaten:** Im selben Import eine vollständige eigene Nord-Meldung und eine zweite Meldung für West, deren Themenbereich nicht erkennbar ist; keine Abhängigkeit zwischen ihnen.

**Aktion:** Anna bestätigt die erste, stellt die zweite zurück und schließt das Einlesen ab. Später nimmt Anna, die für West zuständig ist, die zweite Meldung als Klärungsfall zu sich, legt den Themenbereich Haustechnik fest und bestätigt sie.

**Erwartet:** Erst nur Nord-Vorgang; der zweite Vorschlag samt Quelle bleibt dauerhaft bearbeitbar und ist bis zur Übernahme als Klärungsfall für alle sichtbar. Später eigener West-Vorgang mit Anna als Verantwortlicher ohne doppelte Nord-Anlage. Bei einem unvollständigen zusammengehörigen Vorschlagsbündel erfolgt keine ungültige Teilanlage. Anforderungen: ANF-INT-004, ANF-ORG-004, ANF-ORG-005, ANF-INT-003.

### SZ-INT-008 – Verspätete Information setzt keinen neueren Stand zurück

**Ausgangsdaten:** Auftragstermin wurde am 05.11. bestätigt auf 06.11.2026 14:00 geändert. Eine am 06.11. importierte ältere Mail vom 03.11. nennt noch 05.11.2026 09:00. Vorgang ist inzwischen Abgeschlossen.

**Aktion:** Alte Mail importieren und Vorschläge prüfen.

**Erwartet:** Zeitkonflikt mit altem/neuem Wert sichtbar; kein automatisches Zurücksetzen von Termin oder Endstatus aufgrund späteren Imports. Historischer Beleg ist ergänzbar, fachlicher Ereigniszeitpunkt und Importzeit bleiben unterscheidbar. Anforderungen: ANF-INT-007, ANF-HIST-001, ANF-REP-017.

### SZ-INT-009 – Versandfehler und unklarer Versand erhalten Auswahlstatus

**Ausgangsdaten:** Zwei isolierte Fälle in Angebot ausgewählt mit automatischem Mailentwurf und freigegebenem Umfang 5.400 €, noch kein Auftrag. A: bestätigter Fehler „Empfänger nicht erreichbar“. B: Übertragung ohne eindeutiges Resultat.

**Aktion:** Anna bestätigt Versand und versucht nach dem jeweiligen Ergebnis erneut zu senden.

**Erwartet:** A: sichtbarer Fehler, weiterhin Angebot ausgewählt und kein Auftrag; korrigierter erneuter Versand braucht ausdrückliche Bestätigung. B: unklarer Versand sichtbar, ebenfalls Angebot ausgewählt und kein als bestätigt dargestellter Auftrag; vor erneutem Senden Ergebnis klären, keine Doppelbeauftragung. Später eindeutig belegter Erfolg führt genau einmal zu Beauftragt. Anforderungen: ANF-INT-010, ANF-INT-009.

### SZ-INT-010 – Externe Auftragserteilung separat dokumentieren

**Ausgangsdaten:** `D-WEST-01`, freigegebener Umfang 5.400 €. Anna hat am 03.11.2026 11:00 außerhalb der Anwendung mit schriftlicher Bestätigung beauftragt, bisher ohne Systemerfassung.

**Aktion:** Anna dokumentiert am 04.11. den tatsächlichen Auftrag samt Beleg und früherer Freigabe.

**Erwartet:** Beauftragt mit tatsächlichem Zeitpunkt 03.11. und Erfassungszeit 04.11.; keine künstliche Versandmail, keine zweite Auftragserteilung. Die vorherige Freigabe bleibt nachweisbar. Anforderungen: ANF-INT-011, ANF-REP-012, ANF-HIST-001.

## HIST – Nachvollziehbarkeit

### SZ-HIST-001 – Mehrere Meldungen einer Quelle, vollständige Ereigniskette

**Ausgangsdaten:** `demo-mail-200` enthält in Absatz 1 eine Nord-Meldung und in Absatz 2 eine West-Meldung, beide Haustechnik. `D-NORD-01` durchläuft anschließend Bewertung, Auswahl, Freigabe, Beauftragung, Terminänderung, Durchführung, erfolgloses Ergebnis, Nachbesserung und Abschluss.

**Aktion:** Anna ordnet beide Meldungen getrennt zu und bestätigt die jeweiligen fachlichen Handlungen. Danach die Historie prüfen.

**Erwartet:** Zwei getrennte Meldungszuordnungen zur selben erhaltenen Originalmail. Für jedes relevante Ereignis: Erfassungszeit, Person und damalige Rolle, Objekt/Feld, alter/neuer Wert, Quelle/Fundstelle oder manuelle Aktion, gegebenenfalls abweichende Fachzeit. Ergebnisgründe, Vormerkungen, verbindliche Auswahl, automatischer Mailentwurf und Versand sind getrennt nachvollziehbar. Status-, Angebots-, Freigabe-, Auftrags-, Termin-, Ergebnis- und Nachbesserungskette bleiben erhalten. Anforderungen: ANF-HIST-001, ANF-HIST-002, ANF-DASH-003.

### SZ-HIST-002 – Fehlerhafte Übernahme nachvollziehbar korrigieren

**Ausgangsdaten:** Aus `demo-meldungen.xlsx`, Blatt Meldungen, Zeile 8 wurde eine Beschreibung fälschlich `D-NORD-01` statt `D-WEST-01` zugeordnet; ursprünglicher Import und beide Originalbeschreibungen sind erhalten.

**Aktion:** Anna korrigiert die falsche Zuordnung, stellt die ursprüngliche Nord-Beschreibung wieder her und ergänzt West mit der belegten Information.

**Erwartet:** Korrektur zeigt alte/neue Werte, korrigierende Person, Zeitpunkt und Bezug zur falschen Übernahme. Quelldatei, Fundstelle und ursprünglicher Fehler bleiben nachvollziehbar; kein stilles Überschreiben der Historie. Anforderungen: ANF-HIST-003, ANF-HIST-001, ANF-INT-003.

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
| 10 Direkte kostenfreie Nachbesserung aus Ergebnis prüfen | SZ-REP-010 |
| 11 Erneute Angebotseinholung | SZ-REP-011 |
| 12 Terminänderung | SZ-REP-012 |
| 13 Erfolg und Abschluss | SZ-REP-013 |
| 14 Stornierung | SZ-REP-014 |
| 15 Direktreparatur, Freigabe fehlt | SZ-REP-015 |
| 16 Vorherige Freigabe ausreichend | SZ-REP-016 |
| 17 Direktreparatur unter Grenze, Gesamtbetrag darüber | SZ-REP-017 |
| 18 Excel-Prüfung und Abschluss | SZ-INT-001 |
| 19 Mehrdeutige Mail | SZ-INT-002 |
| 20 Wiederholungsimport | SZ-INT-003 |
| 21 Auftragsmail | SZ-INT-004 |
| 22 Anna-Filter Nord und West | SZ-DASH-001 |
| 23 Gefilterter Export | SZ-INT-005 |
