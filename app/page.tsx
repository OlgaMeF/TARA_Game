import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">TARA Gamification</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Demo-Modul für das Technikforum — unabhängig vom TARA-Wizard unter{" "}
          <code className="rounded bg-gray-200 px-1 dark:bg-gray-800">/tara</code>.
        </p>
        <Link
          href="/game"
          className="mt-6 inline-block rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          Spiel starten →
        </Link>
      </div>
    </main>
  );
}
