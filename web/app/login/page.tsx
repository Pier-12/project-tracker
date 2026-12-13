"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, fieldClass } from "@/components/ui";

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
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-[6px] border border-line bg-paper p-8"
      >
        <h1 className="text-xl font-semibold">Connexion</h1>
        <p className="mt-1 text-sm text-muted">
          Retrouve tes projets et tes tâches.
        </p>

        <div className="mt-6 space-y-4">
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
  );
}
