# Standortübergreifende Reparatursteuerung

Fachliche Projektdokumentation für einen kleinen B2B-Prototyp. Persönliche Meldungen, Excel-Dateien und E-Mails werden in nachvollziehbaren Reparaturvorgängen zusammengeführt.

Die Geschäftsführung erhält einen standortübergreifenden Überblick über Verantwortliche, Bearbeitung, Kosten, Termine und Freigaben. Verantwortliche steuern ihre Vorgänge von der Meldung über Angebote und Beauftragung bis zur Ergebnisprüfung und Nachbesserung.

## Umfang

Die erste Version umfasst manuelle Erfassung, geprüfte Importe auf Abruf, Angebotsbewertung und Auswahl, finanzielle Freigaben, Aufträge, Direktreparaturen, Termine, Dashboards, Excel-Export, ausgehende E-Mails und Historie. Sie verwendet **Demodaten** und eine sichtbare Nutzerauswahl zur Rollensimulation. Je Vorgang ist höchstens ein Auftrag gleichzeitig aktiv.

Angebote werden außerhalb der Plattform eingeholt und manuell oder durch geprüften Import erfasst. Die feste Angebotsauswahl setzt den Vorgang auf Angebot ausgewählt und erzeugt automatisch einen bearbeitbaren Auftragsmailentwurf; erst erfolgreiche Beauftragung, insbesondere erfolgreicher Versand, setzt Beauftragt. Nach negativer Ergebnisprüfung kann mit Begründung zu Angebote offen zurückgekehrt oder direkt ein Folgeangebot für einen neuen Reparaturschritt ausgewählt werden. Beim direkten Weg bleibt Ergebnis prüfen bis zur ausreichenden Freigabe und festen Auswahl erhalten. Danach gilt Angebot ausgewählt; erfolgreicher Auftragsmailversand setzt automatisch Beauftragt, ohne Zwischenstatus Angebote offen. Stornierte Vorgänge sind bis höchstens zum Status unmittelbar vor ihrer Stornierung wiederöffnungsfähig.

Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alle Vorgänge und bearbeitet ausschließlich Freigaben.

Stammdatenverwaltung, Vertretungen, Eilfreigaben, zusätzliche Rechnungsprüfung und Zahlungen gehören nicht zum Umfang. Implementierung, technische Architektur und physische Testdateien folgen später. Diese Dokumentation legt dafür das fachliche Verhalten fest.

## Dokumentation

| Dokument | Inhalt |
| --- | --- |
| [Fachkontext](docs/fachkontext.md) | Rollen, Begriffe, Zuständigkeiten, Geschäftsfall und offene Entscheidungen |
| [Geschäftsregeln](docs/geschaeftsregeln.md) | Verbindliche Regeln und ausdrücklich gekennzeichnete Vorschläge |
| [Statusmodell](docs/statusmodell.md) | Sieben Vorgangsstatus, Übergänge und nächste Aktionen |
| [Datenmodell](docs/datenmodell.md) | Fachliche Objekte, Pflichtangaben, Beziehungen und Konsistenz |
| [Anforderungen](docs/anforderungen.md) | Beobachtbares Verhalten mit Abnahmekriterien |
| [Abnahmeszenarien](docs/abnahmeszenarien.md) | Konkrete Demodaten, Aktionen und erwartete Ergebnisse |

Geschäftsregeln, Anforderungen und Szenarien verwenden dieselben Bereiche: **ORG** Organisation und Zugriffsrechte, **REP** Reparaturvorgänge und Prozess, **DASH** Dashboard und Auswertungen, **INT** Schnittstellen, **HIST** Nachvollziehbarkeit. Die IDs `GR-*`, `ANF-*` und `SZ-*` bleiben bei späteren Ergänzungen stabil.

## Verbindlichkeit und Lesereihenfolge

Die Geschäftsregeln sind die zentrale Definition fachlicher Bedingungen. Andere Dokumente wenden sie an und verweisen auf ihre IDs. **Festgelegt** bezeichnet Vorgaben des Auftrags einschließlich der nachträglichen Präzisierungen. **Modellierungsvorschlag** bezeichnet ergänzende, noch zu bestätigende Ausgestaltung. Offene und bereits geklärte Fachentscheidungen stehen mit stabilen IDs im Fachkontext.

Empfohlene Reihenfolge: Fachkontext → Geschäftsregeln → Status- und Datenmodell → Anforderungen → Abnahmeszenarien. Szenarien zu Modellierungsvorschlägen sind ausdrücklich bedingt und legen keine zusätzlichen verbindlichen Prozessschritte fest.
