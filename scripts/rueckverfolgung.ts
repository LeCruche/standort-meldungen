/**
 * Rückverfolgbarkeitsprüfung (Umsetzungsplan, Abschnitte 10 und 14).
 *
 * Liest Abnahmeszenarien, Anforderungen, Statusmodell und Phasenplan aus `docs/` und vergleicht sie mit
 * den Szenariotests in `tests/szenarien` sowie den von ihnen durchlaufenen Übergängen (`var/rueckverfolgung`).
 *
 * Fehler (Exit-Code 1):
 * - Anforderung ohne Szenario, Szenario ohne oder mit mehreren Phasen, Phasenzuordnung auf unbekanntes Szenario
 * - Test zu unbekanntem Szenario oder doppelter Test
 * - Szenario einer abgeschlossenen Phase (`projektstand.json`) ohne Test
 * - nach P8: Übergang, den kein Szenariotest durchläuft
 *
 * Aufruf: `npm run trace` (nach `npm test`, damit die Aufzeichnungen aktuell sind).
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const WURZEL = path.resolve(import.meta.dirname, '..');
const lies = (datei: string) => readFile(path.join(WURZEL, datei), 'utf8');
/** Entfernt Abschnitte „## Entfallen …“ bis zur nächsten Überschrift zweiter Ebene: entfallene IDs gelten nicht mehr. */
const ohneEntfallen = (text: string) => text.replace(/^## Entfallen[^\n]*\n[\s\S]*?(?=^## |(?![\s\S]))/gm, '');
const PHASEN = ['P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'] as const;
type Phase = (typeof PHASEN)[number];

async function main(): Promise<number> {
  const fehler: string[] = [];
  const hinweise: string[] = [];

  // ------------------------------------------------------------ Spezifikation lesen
  const szenarienText = ohneEntfallen(await lies('docs/abnahmeszenarien.md'));
  const szenarien = new Map<string, string[]>();
  for (const abschnitt of szenarienText.split(/^### /m).slice(1)) {
    const id = /^(SZ-[A-Z]+-\d{3})/.exec(abschnitt)?.[1];
    if (!id) continue;
    const anf = [...abschnitt.matchAll(/Anforderung(?:en)?:([^\n]*)/g)].flatMap((m) => m[1]!.match(/ANF-[A-Z]+-\d{3}/g) ?? []);
    szenarien.set(id, anf);
  }

  const anforderungen = new Set(ohneEntfallen(await lies('docs/anforderungen.md')).match(/^\| (ANF-[A-Z]+-\d{3}) /gm)?.map((z) => z.slice(2, -1)));
  const uebergaenge = new Set(
    (ohneEntfallen(await lies('docs/statusmodell.md')).match(/^\| (T-\d{2}) \|/gm) ?? []).map((z) => z.slice(2, 6)).filter((t) => t !== 'T-01'),
  );

  // Phasenplan: Spalte „Danach vollständig grün“, Kurzschreibweise „SZ-REP-002, -003“
  const plan = await lies('docs/umsetzungsplan.md');
  const phaseVon = new Map<string, Phase[]>();
  for (const zeile of plan.match(/^\| P\d [^\n]*$/gm) ?? []) {
    const spalten = zeile.split('|').map((s) => s.trim());
    const phase = spalten[1]!.slice(0, 2) as Phase;
    let praefix = '';
    for (const teil of spalten[3]!.split(',').map((s) => s.trim())) {
      const voll = /^(SZ-[A-Z]+-)(\d{3})$/.exec(teil);
      const kurz = /^-(\d{3})$/.exec(teil);
      const id = voll ? ((praefix = voll[1]!), teil) : kurz && praefix ? `${praefix}${kurz[1]}` : undefined;
      if (id) phaseVon.set(id, [...(phaseVon.get(id) ?? []), phase]);
    }
  }

  // ------------------------------------------------------------ Spezifikation in sich
  for (const anf of anforderungen) {
    if (![...szenarien.values()].some((liste) => liste.includes(anf))) fehler.push(`${anf}: kein Abnahmeszenario`);
  }
  for (const [sz, anf] of szenarien) {
    for (const a of anf) if (!anforderungen.has(a)) fehler.push(`${sz}: verweist auf unbekannte ${a}`);
    const p = phaseVon.get(sz) ?? [];
    if (p.length !== 1) fehler.push(`${sz}: ${p.length === 0 ? 'keiner Phase' : `mehreren Phasen (${p.join(', ')})`} zugeordnet`);
  }
  for (const sz of phaseVon.keys()) if (!szenarien.has(sz)) fehler.push(`Phasenplan nennt unbekanntes ${sz}`);

  // ------------------------------------------------------------ Tests
  const testOrdner = path.join(WURZEL, 'tests/szenarien');
  const getestet = new Map<string, string>();
  for (const datei of existsSync(testOrdner) ? (await readdir(testOrdner)).filter((d) => d.endsWith('.test.ts')) : []) {
    const inhalt = await readFile(path.join(testOrdner, datei), 'utf8');
    for (const m of inhalt.matchAll(/szenario\(\s*['"`](SZ-[A-Z]+-\d{3})['"`]/g)) {
      const id = m[1]!;
      if (!szenarien.has(id)) fehler.push(`${datei}: Test zu unbekanntem ${id}`);
      if (getestet.has(id)) fehler.push(`${id}: doppelter Test (${getestet.get(id)}, ${datei})`);
      getestet.set(id, datei);
    }
  }

  const stand = JSON.parse(await lies('projektstand.json')) as { abgeschlossenePhase: Phase };
  const abgeschlossen = PHASEN.slice(0, PHASEN.indexOf(stand.abgeschlossenePhase) + 1) as readonly Phase[];
  const ohneTest = [...szenarien.keys()].filter((sz) => !getestet.has(sz));
  for (const sz of ohneTest) {
    const p = phaseVon.get(sz)?.[0];
    if (p && abgeschlossen.includes(p)) fehler.push(`${sz}: kein Test, obwohl ${p} abgeschlossen ist`);
  }
  if (ohneTest.length > 0) hinweise.push(`${ohneTest.length} von ${szenarien.size} Szenarien noch ohne Test (spätere Phasen)`);

  // ------------------------------------------------------------ Durchlaufene Übergänge
  const aufzOrdner = path.join(WURZEL, 'var/rueckverfolgung');
  const durchlaufen = new Set<string>();
  if (existsSync(aufzOrdner)) {
    for (const datei of await readdir(aufzOrdner)) {
      const a = JSON.parse(await readFile(path.join(aufzOrdner, datei), 'utf8')) as { uebergaenge: string[] };
      a.uebergaenge.forEach((t) => durchlaufen.add(t));
    }
  } else if (getestet.size > 0) {
    hinweise.push('Keine Aufzeichnungen in var/rueckverfolgung – zuerst `npm test` ausführen');
  }
  const offen = [...uebergaenge].filter((t) => !durchlaufen.has(t)).sort();
  if (offen.length > 0) {
    const text = `Übergänge ohne Szenariotest: ${offen.join(', ')}`;
    (stand.abgeschlossenePhase === 'P8' ? fehler : hinweise).push(text);
  }

  // ------------------------------------------------------------ Bericht
  console.log(`Rückverfolgbarkeit – abgeschlossene Phase: ${stand.abgeschlossenePhase}`);
  console.log(
    `  ${anforderungen.size} Anforderungen, ${szenarien.size} Szenarien, ${uebergaenge.size} Übergänge; ` +
      `${getestet.size} Szenariotests, ${durchlaufen.size} Übergänge durchlaufen`,
  );
  hinweise.forEach((h) => console.log(`  Hinweis: ${h}`));
  fehler.forEach((f) => console.error(`  FEHLER: ${f}`));
  console.log(fehler.length === 0 ? 'OK' : `${fehler.length} Fehler`);
  return fehler.length === 0 ? 0 : 1;
}

process.exitCode = await main();
