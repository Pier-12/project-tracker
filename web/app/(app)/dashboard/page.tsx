import Link from "next/link";
import CountUp from "@/components/CountUp";
import { apiFetch } from "@/lib/api";
import { ProjectsChart, StatusChart } from "./Charts";
import { CircleCheck, Folder, ListTodo, TriangleAlert } from "lucide-react";

export const metadata = { title: "Tableau de bord" }; // "Projets" dans projects/page.tsx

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

export default async function DashboardPage() {
  const stats = await apiFetch<Stats>("/api/stats");
  const { totals } = stats;

  const kpis = [
    {
      label: "Projets",
      value: totals.projects,
      icon: <Folder size={18} />,
      tint: "bg-accent-soft text-accent",
    },
    {
      label: "Tâches",
      value: totals.tasks,
      icon: <ListTodo size={18} />,
      tint: "bg-todo-soft text-muted",
    },
    {
      label: "Terminées",
      value: totals.done,
      hint: totals.tasks > 0 ? `sur ${totals.tasks}` : undefined,
      icon: <CircleCheck size={18} />,
      tint: "bg-done-soft text-done",
    },
    {
      label: "En retard",
      value: totals.overdue,
      alert: totals.overdue > 0,
      icon: <TriangleAlert size={18} />,
      tint:
        totals.overdue > 0
          ? "bg-late-soft text-late"
          : "bg-todo-soft text-muted",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Tableau de bord</h1>
      <p className="mt-1 text-sm text-muted">
        L’état de tes projets et de tes tâches.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-line bg-line md:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="flex items-start justify-between bg-paper p-5"
          >
            <div>
              <p className="text-sm text-muted">{k.label}</p>
              <p
                className={`mt-1 flex items-baseline gap-2 text-3xl font-semibold ${
                  k.alert ? "text-late" : ""
                }`}
              >
                <CountUp value={k.value} />
                {k.hint && (
                  <span className="text-sm font-normal text-muted">
                    {k.hint}
                  </span>
                )}
              </p>
            </div>
            <span
              className={`grid size-9 place-items-center rounded-[6px] ${k.tint}`}
            >
              {k.icon}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_3fr]">
        <section className="rounded-[6px] border border-line bg-paper p-5">
          <h2 className="mb-4 text-sm font-medium">Tâches par statut</h2>
          <StatusChart data={stats.byStatus} />
        </section>

        <section className="rounded-[6px] border border-line bg-paper p-5">
          <h2 className="mb-4 text-sm font-medium">Tâches par projet</h2>
          <ProjectsChart data={stats.byProject} />
        </section>
      </div>

      <section className="mt-6 rounded-[6px] border border-line bg-paper">
        <h2 className="border-b border-line px-5 py-3 text-sm font-medium">
          Tâches en retard
        </h2>
        {stats.overdueTasks.length === 0 ? (
          <p className="px-5 py-4 text-sm text-muted">
            Rien n’est en retard pour le moment.
          </p>
        ) : (
          <ul className="stagger divide-y divide-line">
            {stats.overdueTasks.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{t.title}</p>
                  <Link
                    href={`/projects/${t.projectId}`}
                    className="text-sm text-muted transition-colors hover:text-ink hover:underline"
                  >
                    {t.projectName}
                  </Link>
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums text-late">
                  {new Date(t.dueDate).toLocaleDateString("fr-FR", {
                    timeZone: "UTC",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
