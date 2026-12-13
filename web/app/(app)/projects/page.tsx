import { apiFetch, type Collection } from "@/lib/api";
import { createProject } from "./actions";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: string;
  createdAt: string;
};

export default async function ProjectsPage() {
  const data = await apiFetch<Collection<Project>>("/api/projects");
  const projects = data.member ?? [];

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Mes projets</h1>

      <form
        action={createProject}
        className="mb-6 space-y-3 rounded-lg bg-white p-4 shadow-sm"
      >
        <h2 className="font-medium">Nouveau projet</h2>
        <input
          name="name"
          required
          maxLength={150}
          placeholder="Nom du projet"
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <textarea
          name="description"
          rows={2}
          placeholder="Description (optionnelle)"
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          className="rounded bg-black px-4 py-2 text-sm text-white"
        >
          Créer le projet
        </button>
      </form>

      {projects.length === 0 ? (
        <p className="text-gray-500">Aucun projet pour le moment.</p>
      ) : (
        <ul className="space-y-3">
          {projects.map((p) => (
            <li key={p.id} className="rounded-lg bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <Link
                  href={`/projects/${p.id}`}
                  className="font-medium hover:underline"
                >
                  {p.name}
                </Link>
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs">
                  {p.status}
                </span>
              </div>
              {p.description && (
                <p className="mt-1 text-sm text-gray-600">{p.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
