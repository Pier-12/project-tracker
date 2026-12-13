"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";

export async function createProject(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) return;

  await apiFetch("/api/projects", {
    method: "POST",
    body: JSON.stringify({ name, description: description || null }),
  });

  revalidatePath("/projects");
}
