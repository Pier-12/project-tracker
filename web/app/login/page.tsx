"use client";

import { FolderKanban } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, fieldClass } from "@/components/ui";

const PREVIEW = [
  { title: "Maquettes validées", label: "Terminée", dot: "bg-done" },
  { title: "API des projets", label: "En cours", dot: "bg-accent-bright" },
  { title: "Rédiger le README", label: "À faire", dot: "bg-todo" },
];

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(
        data?.error ?? "Connexion impossible. Réessaie dans un instant.",
      );
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.1fr_1fr]">
      <aside className="grid-pattern hidden flex-col justify-between bg-side p-12 text-side-ink lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-[6px] bg-accent text-white">
            <FolderKanban size={17} />
          </span>
          <span className="text-sm font-semibold text-white">
            Project Tracker
          </span>
        </div>

        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-tight text-white">
            Garde le cap sur tes projets, une tâche après l’autre.
          </h2>
          <p className="mt-3 max-w-sm">
            Tableau de tâches, droits par projet et suivi des retards, au même
            endroit.
          </p>

          <ul className="stagger mt-10 max-w-sm space-y-3">
            {PREVIEW.map((t) => (
              <li
                key={t.title}
                className="flex items-center justify-between rounded-[6px] border border-side-line bg-white/5 px-4 py-3 text-sm"
              >
                <span className="text-white">{t.title}</span>
                <span className="flex items-center gap-2">
                  <span
                    className={`size-2 rounded-full ${t.dot}`}
                    aria-hidden="true"
                  />
                  {t.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-side-ink/70">
          Projet réalisé avec Symfony et Next.js
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center bg-paper p-6 lg:min-h-0">
        <form onSubmit={onSubmit} className="page-enter w-full max-w-sm">
          <h1 className="text-2xl font-semibold">Connexion</h1>
          <p className="mt-1 text-sm text-muted">
            Retrouve tes projets et tes tâches.
          </p>

          <div className="mt-8 space-y-4">
            <label className="block text-sm font-medium">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className={`${fieldClass} mt-1.5 font-normal`}
              />
            </label>

            <label className="block text-sm font-medium">
              Mot de passe
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className={`${fieldClass} mt-1.5 font-normal`}
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-late">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="mt-6 w-full">
            {loading ? "Connexion en cours…" : "Se connecter"}
          </Button>
        </form>
      </main>
    </div>
  );
}
