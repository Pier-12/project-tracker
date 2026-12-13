import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ProjectsChart, StatusChart } from "./Charts";

type Stats = {
  totals: { projects: number; tasks: number; done: number; overdue: number };
  byStatus: { todo: number; in_progress: number; done: number };
  byProject: {
    id: number;
    name: string;
    todo: number;
    in_progress: number;
    done: number;
  }[];
  overdueTasks: {
    id: number;
    title: string;
    dueDate: string;
    projectId: number;
    projectName: string;
  }[];
};

function Kpi({
  label,
  value,
  alert = false,
}: {
  label: string;
  value: number;
  alert?: boolean;
}) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-600">{label}</p>
      <p
        className={`mt-1 text-3xl font-semibold ${
          alert && value > 0 ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export default async function DashboardPage() {
  const stats = await apiFetch<Stats>("/api/stats");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Tableau de bord</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi label="Projets" value={stats.totals.projects} />
        <Kpi label="Tâches" value={stats.totals.tasks} />
        <Kpi label="Terminées" value={stats.totals.done} />
        <Kpi label="En retard" value={stats.totals.overdue} alert />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <h2 className="mb-2 font-medium">Tâches par statut</h2>
          <StatusChart data={stats.byStatus} />
        </section>
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <h2 className="mb-2 font-medium">Tâches par projet</h2>
          <ProjectsChart data={stats.byProject} />
        </section>
      </div>

      <section className="rounded-lg bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-medium">Tâches en retard</h2>
        {stats.overdueTasks.length === 0 ? (
          <p className="text-sm text-gray-500">Aucune tâche en retard.</p>
        ) : (
          <ul className="divide-y">
            {stats.overdueTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <Link
                    href={`/projects/${t.projectId}`}
                    className="text-sm text-gray-600 hover:underline"
                  >
                    {t.projectName}
                  </Link>
                </div>
                <span className="text-sm text-red-600">
                  {new Date(t.dueDate).toLocaleDateString("fr-FR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
