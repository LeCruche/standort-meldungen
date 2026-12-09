# Standortübergreifende Reparatursteuerung

Fachliche Projektdokumentation und Umsetzung eines kleinen B2B-Prototyps. Persönliche Meldungen, Excel-Dateien und E-Mails werden in nachvollziehbaren Reparaturvorgängen zusammengeführt.

Die Geschäftsführung erhält einen standortübergreifenden Überblick über Verantwortliche, Bearbeitung, Kosten, Termine und Freigaben. Verantwortliche steuern ihre Vorgänge von der Meldung über Angebote und Beauftragung bis zur Ergebnisprüfung und Nachbesserung.

## Umfang

Die erste Version umfasst manuelle Erfassung, den Excel-Import bestehender Vorgangslisten, Anfragemails an Anbieter, Angebote per Mail über ein simuliertes Postfach oder manuell, Angebotsbewertung und Auswahl, Direktreparaturen ohne Angebot, finanzielle Freigaben, Aufträge, Termine, Dashboards, Excel-Export, Anfrage- und Auftragsmails mit simuliertem Versand und Historie. Die Plattform strukturiert und dokumentiert; sie ersetzt keine Werkzeuge, sondern versendet Mails und ordnet Antworten zu. Sie verwendet **Demodaten** und eine sichtbare Nutzerauswahl zur Rollensimulation. Je Vorgang ist höchstens ein Auftrag gleichzeitig aktiv.

Ein Vorgang durchläuft Neu → Angebote einholen → Angebot ausgewählt → Beauftragt → Ergebnis prüfen → Abgeschlossen; jederzeit ist Storniert möglich, mit begrenzter Wiederöffnung. Es gibt zwei Wege zur Reparatur: per Anfragemail Angebote einholen und eines auswählen, oder ohne Angebot direkt eine Direktreparatur beauftragen (dann Neu → Beauftragt). Die feste Angebotsauswahl erzeugt automatisch einen bearbeitbaren Auftragsmailentwurf; erst erfolgreicher Versand oder eine belegte externe Erteilung setzt Beauftragt. Nach negativem Ergebnis stehen dieselben zwei Wege in einem neuen Reparaturschritt offen.

Verantwortliche lesen und bearbeiten ausschließlich ihre Zuständigkeiten. Die Geschäftsführung liest alle Vorgänge und bearbeitet ausschließlich Freigaben sowie die Übertragung von Klärungsfällen. Die finanzielle Freigabe wird je Vorgang einmal erteilt (Vorgangsfreigabe); spätere Mehrkosten über 20 % des Ausgangswerts zeigt eine Liste der Geschäftsführung an, ohne weitere Freigabe zu verlangen. Excel-Zeilen ohne Themenbereich werden für alle sichtbare Klärungsfälle, bis eine Verantwortliche des Standorts sie übernimmt oder die Geschäftsführung sie überträgt.

Stammdatenverwaltung, Vertretungen, Eilfreigaben, Rechnungsprüfung, Zahlungen sowie die mit den Umfangsentscheidungen U-01 und U-02 gestrichenen Teile (Nacherfassung bereits durchgeführter Reparaturen mit historischer Freigabeprüfung, Kostenkorrekturen, Korrekturfunktion für Importe) gehören nicht zum Umfang. Der [Umsetzungsplan](docs/umsetzungsplan.md) beschreibt Architektur, Datenhaltung, Phasen und Teststrategie der technischen Umsetzung; die übrigen Dokumente legen das fachliche Verhalten fest.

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

Die Geschäftsregeln sind die zentrale Definition fachlicher Bedingungen. Andere Dokumente wenden sie an und verweisen auf ihre IDs. Alle Regeln, Anforderungen und Szenarien sind **festgelegt**. Geklärte und offene Fachentscheidungen einschließlich der Umfangsentscheidungen U-01 und U-02 stehen mit stabilen IDs im Fachkontext; offen ist nur die Wahl eines produktiven Mailanbieters beziehungsweise einer Mailschnittstelle (O-05), die für den Prototyp nicht nötig ist. Entfallene IDs werden in jedem Dokument unter „Entfallen“ geführt und nicht wiederverwendet.

Empfohlene Reihenfolge: Fachkontext → Geschäftsregeln → Status- und Datenmodell → Anforderungen → Abnahmeszenarien → Umsetzungsplan. Technische Festlegungen ändern keine fachlichen Regeln.

## Entwicklung

Voraussetzungen: Node.js 22 oder neuer und PostgreSQL 17, entweder nativ (z. B. `brew install postgresql@17`) oder über `docker compose up -d`. Beide Varianten verwenden Benutzer und Passwort `reparatur` auf Port 5432.

```bash
npm install
cp .env.example .env            # Verbindungen für Entwicklung und Tests
# nur bei nativem PostgreSQL einmalig:
#   psql -d postgres -c "CREATE ROLE reparatur LOGIN PASSWORD 'reparatur' CREATEDB;"
#   createdb -O reparatur reparatur
npm run db:migrate && npm run db:seed
npm run dev                     # http://localhost:3000
```

| Befehl | Zweck |
| --- | --- |
| `npm test` | Domänen-, Invarianten-, Anwendungs- und Szenariotests; jeder Test erhält eine eigene Datenbank |
| `npm run check` | Typen, Lint, Architekturgrenzen, Tests und Rückverfolgbarkeit wie in der CI |
| `npm run e2e` | Ende-zu-Ende-Tests im Browser (Playwright) gegen die Datenbank `reparatur_e2e`; einmalig `npx playwright install chromium` |
| `npm run trace` | Rückverfolgbarkeit: Anforderungen, Szenarien, Phasen und durchlaufene Übergänge |
| `npm run db:reset` | Demo auf den Seed-Zustand zurücksetzen (auch auf der Seite „Demo“) |
| `npm run db:generate` | Migration aus geändertem Schema erzeugen |

Der Umsetzungsstand steht im [Umsetzungsplan](docs/umsetzungsplan.md), Abschnitt 15; die zuletzt abgeschlossene Phase in `projektstand.json`.
