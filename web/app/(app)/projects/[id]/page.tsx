import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch, type Collection } from "@/lib/api";
import { deleteProject } from "./actions";
import NewTaskForm from "./NewTaskForm";
import TaskBoard, { type BoardTask, type TaskStatus } from "./TaskBoard";
import SubmitButton from "@/components/SubmitButton";
import { projectColor } from "@/lib/colors";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: string;
};

type ApiTask = {
  id: number;
  title: string;
  status: TaskStatus;
  priority: number;
  dueDate: string | null;
};

function isPast(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}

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
    apiFetch<Collection<ApiTask>>(
      `/api/tasks?project=/api/projects/${projectId}`,
    ),
  ]);

  const tasks: BoardTask[] = (tasksData.member ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate,
    duePast: t.dueDate !== null && isPast(t.dueDate),
  }));

  return (
    <div>
      <Link
        href="/projects"
        className="text-sm text-muted transition-colors hover:text-ink"
      >
        Retour aux projets
      </Link>

      <div className="mt-4 flex items-start justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-[8px] text-lg font-semibold text-white"
            style={{ backgroundColor: projectColor(project.id) }}
            aria-hidden="true"
          >
            {project.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold">{project.name}</h1>
            {project.description && (
              <p className="mt-1 max-w-prose text-muted">
                {project.description}
              </p>
            )}
          </div>
        </div>
        <form action={deleteProject.bind(null, projectId)}>
          <SubmitButton variant="danger" pendingLabel="Suppression…">
            Supprimer le projet
          </SubmitButton>
        </form>
      </div>

      <NewTaskForm projectId={projectId} />

      <div className="mt-10">
        <TaskBoard projectId={projectId} tasks={tasks} />
      </div>
    </div>
  );
}
