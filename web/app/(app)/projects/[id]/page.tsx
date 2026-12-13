import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui";
import { apiFetch, type Collection } from "@/lib/api";
import { deleteProject } from "./actions";
import NewTaskForm from "./NewTaskForm";
import TaskBoard, { type BoardTask, type TaskStatus } from "./TaskBoard";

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
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="mt-1 max-w-prose text-muted">{project.description}</p>
          )}
        </div>
        <form action={deleteProject.bind(null, projectId)}>
          <Button type="submit" variant="danger">
            Supprimer le projet
          </Button>
        </form>
      </div>

      <NewTaskForm projectId={projectId} />

      <div className="mt-10">
        <TaskBoard projectId={projectId} tasks={tasks} />
      </div>
    </div>
  );
}
