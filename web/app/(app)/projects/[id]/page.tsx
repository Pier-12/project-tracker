import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch, type Collection } from "@/lib/api";
import {
  createTask,
  deleteProject,
  deleteTask,
  setTaskStatus,
} from "./actions";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: string;
};

type Task = {
  id: number;
  title: string;
  status: "todo" | "in_progress" | "done";
  priority: number;
  dueDate: string | null;
};

const COLUMNS = [
  { status: "todo", label: "À faire" },
  { status: "in_progress", label: "En cours" },
  { status: "done", label: "Terminées" },
] as const;

const PRIORITIES: Record<number, string> = {
  1: "Haute",
  2: "Normale",
  3: "Basse",
};

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const projectId = Number(id);

  const [project, tasksData] = await Promise.all([
    apiFetch<Project>(`/api/projects/${projectId}`),
    apiFetch<Collection<Task>>(`/api/tasks?project=/api/projects/${projectId}`),
  ]);
  const tasks = tasksData.member ?? [];

  return (
    <div>
      <Link href="/projects" className="text-sm text-gray-600 hover:underline">
        ← Mes projets
      </Link>

      <div className="mt-2 mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-gray-600">{project.description}</p>
          )}
        </div>
        <form action={deleteProject.bind(null, projectId)}>
          <button className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50">
            Supprimer le projet
          </button>
        </form>
      </div>

      <form
        action={createTask.bind(null, projectId)}
        className="mb-6 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm"
      >
        <label className="min-w-48 flex-1 text-sm">
          Nouvelle tâche
          <input
            name="title"
            required
            maxLength={200}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Priorité
          <select
            name="priority"
            defaultValue="2"
            className="mt-1 block rounded border border-gray-300 px-3 py-2"
          >
            <option value="1">Haute</option>
            <option value="2">Normale</option>
            <option value="3">Basse</option>
          </select>
        </label>
        <label className="text-sm">
          Échéance
          <input
            name="dueDate"
            type="date"
            className="mt-1 block rounded border border-gray-300 px-3 py-2"
          />
        </label>
        <button className="rounded bg-black px-4 py-2 text-sm text-white">
          Ajouter
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);
          return (
            <section key={col.status} className="rounded-lg bg-gray-100 p-3">
              <h2 className="mb-3 text-sm font-semibold">
                {col.label} ({colTasks.length})
              </h2>

              <ul className="space-y-2">
                {colTasks.map((t) => (
                  <li key={t.id} className="rounded bg-white p-3 shadow-sm">
                    <p className="font-medium">{t.title}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Priorité{" "}
                      {PRIORITIES[t.priority]?.toLowerCase() ?? t.priority}
                      {t.dueDate &&
                        ` · échéance le ${new Date(t.dueDate).toLocaleDateString("fr-FR")}`}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {COLUMNS.filter((c) => c.status !== t.status).map((c) => (
                        <form
                          key={c.status}
                          action={setTaskStatus.bind(
                            null,
                            t.id,
                            projectId,
                            c.status,
                          )}
                        >
                          <button className="text-xs text-gray-600 underline hover:text-black">
                            → {c.label}
                          </button>
                        </form>
                      ))}
                      <form
                        action={deleteTask.bind(null, t.id, projectId)}
                        className="ml-auto"
                      >
                        <button className="text-xs text-red-600 hover:underline">
                          Supprimer
                        </button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
