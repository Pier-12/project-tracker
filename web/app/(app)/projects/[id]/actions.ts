"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

export async function createTask(
  projectId: number,
  formData: FormData,
): Promise<void> {
  const title = String(formData.get("title") ?? "").trim();
  const priority = Number(formData.get("priority") ?? 2);
  const due = String(formData.get("dueDate") ?? "");

  if (!title) return;

  await apiFetch("/api/tasks", {
    method: "POST",
    body: JSON.stringify({
      title,
      priority,
      project: `/api/projects/${projectId}`,
      ...(due ? { dueDate: `${due}T00:00:00+00:00` } : {}),
    }),
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function setTaskStatus(
  taskId: number,
  projectId: number,
  status: string,
): Promise<void> {
  await apiFetch(`/api/tasks/${taskId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/merge-patch+json" },
    body: JSON.stringify({ status }),
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function deleteTask(
  taskId: number,
  projectId: number,
): Promise<void> {
  await apiFetch(`/api/tasks/${taskId}`, { method: "DELETE" });
  revalidatePath(`/projects/${projectId}`);
}

export async function deleteProject(projectId: number): Promise<void> {
  await apiFetch(`/api/projects/${projectId}`, { method: "DELETE" });
  revalidatePath("/projects");
  redirect("/projects");
}
