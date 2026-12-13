import { apiFetch, type Collection } from "@/lib/api";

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

      {projects.length === 0 ? (
        <p className="text-gray-500">Aucun projet pour le moment.</p>
      ) : (
        <ul className="space-y-3">
          {projects.map((p) => (
            <li key={p.id} className="rounded-lg bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">{p.name}</h2>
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
