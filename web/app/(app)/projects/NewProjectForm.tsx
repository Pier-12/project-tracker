"use client";

import { useRef } from "react";
import { fieldClass } from "@/components/ui";
import { createProject } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export default function NewProjectForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(formData: FormData) {
    await createProject(formData);
    formRef.current?.reset();
  }

  return (
    <form
      ref={formRef}
      action={onSubmit}
      className="mt-6 grid gap-3 md:grid-cols-[1fr_1.5fr_auto]"
    >
      <input
        name="name"
        required
        maxLength={150}
        aria-label="Nom du projet"
        placeholder="Nom du projet"
        className={fieldClass}
      />
      <input
        name="description"
        aria-label="Description"
        placeholder="Description (facultative)"
        className={fieldClass}
      />
      <SubmitButton pendingLabel="Création…">Créer le projet</SubmitButton>
    </form>
  );
}
