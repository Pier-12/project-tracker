import Link from "next/link";
import { apiFetch, type Collection } from "@/lib/api";
import NewProjectForm from "./NewProjectForm";
import { projectColor } from "@/lib/colors";

export const metadata = { title: "Tableau de bord" }; // "Projets" dans projects/page.tsx

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: string;
  createdAt: string;
};

const STATUS: Record<string, { label: string; dot: string }> = {
  active: { label: "Actif", dot: "bg-done" },
  archived: { label: "Archivé", dot: "bg-todo" },
};

export default async function ProjectsPage() {
  const data = await apiFetch<Collection<Project>>("/api/projects");
  const projects = data.member ?? [];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Projets</h1>
      <p className="mt-1 text-sm text-muted">
        {data.totalItems === 0
          ? "Aucun projet pour le moment."
          : `${data.totalItems} projet${data.totalItems > 1 ? "s" : ""}`}
      </p>

      <NewProjectForm />

      {projects.length === 0 ? (
        <p className="mt-10 text-sm text-muted">
          Crée ton premier projet avec le formulaire ci-dessus.
        </p>
      ) : (
        <ul className="stagger mt-8 divide-y divide-line rounded-[6px] border border-line bg-paper">
          {projects.map((p) => {
            const status = STATUS[p.status] ?? {
              label: p.status,
              dot: "bg-todo",
            };
            return (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-canvas"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-[6px] text-sm font-semibold text-white"
                      style={{ backgroundColor: projectColor(p.id) }}
                      aria-hidden="true"
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      {p.description && (
                        <p className="mt-0.5 truncate text-sm text-muted">
                          {p.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-5 text-sm text-muted">
                    <span className="flex items-center gap-2">
                      <span
                        className={`size-2 rounded-full ${status.dot}`}
                        aria-hidden="true"
                      />
                      {status.label}
                    </span>
                    <span className="hidden tabular-nums sm:inline">
                      {new Date(p.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
