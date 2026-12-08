import Link from 'next/link';

export default function NichtGefunden() {
  return (
    <section className="max-w-xl space-y-3">
      <h1 className="text-2xl font-semibold">Nicht gefunden</h1>
      <p>Diese Seite gibt es nicht, oder sie ist für die gewählte Person nicht sichtbar.</p>
      <Link href="/" className="underline">
        Zur Übersicht
      </Link>
    </section>
  );
}
