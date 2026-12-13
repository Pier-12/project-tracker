"use client";

import { useRef } from "react";
import { fieldClass } from "@/components/ui";
import { createTask } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export default function NewTaskForm({ projectId }: { projectId: number }) {
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(formData: FormData) {
    await createTask(projectId, formData);
    formRef.current?.reset();
  }

  return (
    <form
      ref={formRef}
      action={onSubmit}
      className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end"
    >
      <label className="text-sm font-medium">
        Nouvelle tâche
        <input
          name="title"
          required
          maxLength={200}
          className={`${fieldClass} mt-1.5 font-normal`}
        />
      </label>

      <label className="text-sm font-medium">
        Priorité
        <select
          name="priority"
          defaultValue="2"
          className={`${fieldClass} mt-1.5 font-normal`}
        >
          <option value="1">Haute</option>
          <option value="2">Normale</option>
          <option value="3">Basse</option>
        </select>
      </label>

      <label className="text-sm font-medium">
        Échéance
        <input
          name="dueDate"
          type="date"
          className={`${fieldClass} mt-1.5 font-normal`}
        />
      </label>

      <SubmitButton pendingLabel="Ajout…">Ajouter la tâche</SubmitButton>
    </form>
  );
}
