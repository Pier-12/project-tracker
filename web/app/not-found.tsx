import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 p-4 text-gray-900">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-gray-600">
        Cette page n’existe pas, ou tu n’y as pas accès.
      </p>
      <Link href="/projects" className="text-sm underline">
        Retour à mes projets
      </Link>
    </main>
  );
}
