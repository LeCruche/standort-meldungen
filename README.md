# Standortübergreifende Reparatursteuerung

Fachliche Projektdokumentation für einen kleinen B2B-Prototyp. Persönliche Meldungen, Excel-Dateien und E-Mails werden in nachvollziehbaren Reparaturvorgängen zusammengeführt.

Die Geschäftsführung erhält einen standortübergreifenden Überblick über Verantwortliche, Bearbeitung, Kosten, Termine und Freigaben. Verantwortliche steuern ihre Vorgänge von der Meldung über Angebote und Beauftragung bis zur Ergebnisprüfung und Nachbesserung.

## Umfang

Die erste Version umfasst manuelle Erfassung, geprüfte Importe auf Abruf, Angebotsbewertung und Auswahl, finanzielle Freigaben, Aufträge, Direktreparaturen, Termine, Dashboards, Excel-Export, ausgehende E-Mails und Historie. Sie verwendet **Demodaten** und eine sichtbare Nutzerauswahl zur Rollensimulation. Je Vorgang ist höchstens ein Auftrag gleichzeitig aktiv.

Angebote werden außerhalb der Plattform eingeholt und manuell oder durch geprüften Import erfasst. Die feste Angebotsauswahl setzt den Vorgang auf Angebot ausgewählt und erzeugt automatisch einen bearbeitbaren Auftragsmailentwurf; erst erfolgreiche Beauftragung, insbesondere erfolgreicher Versand, setzt Beauftragt. Nach negativer Ergebnisprüfung kann mit Begründung zu Angebote offen zurückgekehrt oder direkt ein Folgeangebot für einen neuen Reparaturschritt ausgewählt werden. Beim direkten Weg bleibt Ergebnis prüfen bis zur ausreichenden Freigabe und festen Auswahl erhalten. Danach gilt Angebot ausgewählt; erfolgreicher Auftragsmailversand setzt automatisch Beauftragt, ohne Zwischenstatus Angebote offen. Stornierte Vorgänge sind bis höchstens zum Status unmittelbar vor ihrer Stornierung wiederöffnungsfähig.

Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alle Vorgänge und bearbeitet ausschließlich Freigaben sowie die Übertragung von Klärungsfällen. Die finanzielle Freigabe wird je Vorgang einmal erteilt (Vorgangsfreigabe); spätere Mehrkosten über 20 % des Ausgangswerts zeigt eine Liste der Geschäftsführung an, ohne weitere Freigabe zu verlangen. Importierte Meldungen mit bekanntem Standort, aber unklarer Zuständigkeit sind für alle sichtbare Klärungsfälle, bis sie eine Verantwortliche des Standorts übernimmt oder die Geschäftsführung überträgt.

Stammdatenverwaltung, Vertretungen, Eilfreigaben, zusätzliche Rechnungsprüfung und Zahlungen gehören nicht zum Umfang. Der [Umsetzungsplan](docs/umsetzungsplan.md) beschreibt Architektur, Datenhaltung, Phasen und Teststrategie der technischen Umsetzung; die übrigen Dokumente legen das fachliche Verhalten fest.

## Dokumentation

| Dokument | Inhalt |
| --- | --- |
| [Fachkontext](docs/fachkontext.md) | Rollen, Begriffe, Zuständigkeiten, Geschäftsfall und Entscheidungsstand |
| [Geschäftsregeln](docs/geschaeftsregeln.md) | Verbindliche Regeln |
| [Statusmodell](docs/statusmodell.md) | Sieben Vorgangsstatus, Übergänge und nächste Aktionen |
| [Datenmodell](docs/datenmodell.md) | Fachliche Objekte, Pflichtangaben, Beziehungen und Konsistenz |
| [Anforderungen](docs/anforderungen.md) | Beobachtbares Verhalten mit Abnahmekriterien |
| [Abnahmeszenarien](docs/abnahmeszenarien.md) | Konkrete Demodaten, Aktionen und erwartete Ergebnisse |
| [Umsetzungsplan](docs/umsetzungsplan.md) | Technische Umsetzung: Architektur, Datenhaltung, Phasen, Teststrategie und Festlegungen |

Geschäftsregeln, Anforderungen und Szenarien verwenden dieselben Bereiche: **ORG** Organisation und Zugriffsrechte, **REP** Reparaturvorgänge und Prozess, **DASH** Dashboard und Auswertungen, **INT** Schnittstellen, **HIST** Nachvollziehbarkeit. Die IDs `GR-*`, `ANF-*` und `SZ-*` bleiben bei späteren Ergänzungen stabil.

## Verbindlichkeit und Lesereihenfolge

Die Geschäftsregeln sind die zentrale Definition fachlicher Bedingungen. Andere Dokumente wenden sie an und verweisen auf ihre IDs. Alle Regeln, Anforderungen und Szenarien sind **festgelegt**; die früheren Modellierungsvorschläge wurden mit O-04 bestätigt. Geklärte und offene Fachentscheidungen stehen mit stabilen IDs im Fachkontext; offen ist nur die Wahl eines produktiven Mailanbieters (O-05), die für den Prototyp nicht nötig ist.

Empfohlene Reihenfolge: Fachkontext → Geschäftsregeln → Status- und Datenmodell → Anforderungen → Abnahmeszenarien → Umsetzungsplan. Technische Festlegungen ändern keine fachlichen Regeln.
