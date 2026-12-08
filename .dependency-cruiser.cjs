/**
 * Architekturgrenzen (Umsetzungsplan, Abschnitt 3):
 * - Domänenkern ohne I/O: importiert nur sich selbst und src/config.
 * - Oberfläche ruft nur Befehle und Abfragen auf, nie Datenbank oder Infrastruktur direkt.
 * - Infrastruktur kennt weder Anwendung noch Oberfläche.
 */
module.exports = {
  forbidden: [
    {
      name: 'domain-ohne-io',
      severity: 'error',
      comment: 'Der Domänenkern ist eine reine Bibliothek ohne Datenbank, Netz oder Framework.',
      from: { path: '^src/domain' },
      to: { pathNot: ['^src/domain', '^src/config'] },
    },
    {
      name: 'oberflaeche-nur-ueber-anwendung',
      severity: 'error',
      comment: 'Die Oberfläche greift nie direkt auf Datenbank oder Infrastruktur zu.',
      from: { path: '^src/app/' },
      to: { path: ['^src/infrastructure', '^node_modules/(pg|drizzle-orm)/'] },
    },
    {
      name: 'infrastruktur-unabhaengig',
      severity: 'error',
      from: { path: '^src/infrastructure' },
      to: { path: ['^src/application/', '^src/app/'] },
    },
    {
      name: 'anwendung-ohne-oberflaeche',
      severity: 'error',
      from: { path: '^src/application' },
      to: { path: '^src/app/' },
    },
    {
      name: 'keine-zyklen',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default'] },
  },
};
