"use client";

import { useOptimistic, useState, useTransition } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { deleteTask, setTaskStatus } from "./actions";

export type TaskStatus = "todo" | "in_progress" | "done";

export type BoardTask = {
  id: number;
  title: string;
  status: TaskStatus;
  priority: number;
  dueDate: string | null;
  duePast: boolean;
};

type Action =
  | { type: "move"; id: number; status: TaskStatus }
  | { type: "remove"; id: number };

const COLUMNS: {
  status: TaskStatus;
  label: string;
  dot: string;
  chip: string;
}[] = [
  {
    status: "todo",
    label: "À faire",
    dot: "bg-todo",
    chip: "bg-todo-soft text-muted",
  },
  {
    status: "in_progress",
    label: "En cours",
    dot: "bg-progress",
    chip: "bg-accent-soft text-accent",
  },
  {
    status: "done",
    label: "Terminées",
    dot: "bg-done",
    chip: "bg-done-soft text-done",
  },
];

// Le liseré de gauche encode la priorité (le libellé est aussi écrit en texte).
const PRIORITY: Record<number, { label: string; edge: string }> = {
  1: { label: "Haute", edge: "border-l-ink" },
  2: { label: "Normale", edge: "border-l-todo" },
  3: { label: "Basse", edge: "border-l-line" },
};

const MOVES: Record<TaskStatus, { label: string; to: TaskStatus }[]> = {
  todo: [
    { label: "Démarrer", to: "in_progress" },
    { label: "Terminer", to: "done" },
  ],
  in_progress: [
    { label: "Terminer", to: "done" },
    { label: "Remettre à faire", to: "todo" },
  ],
  done: [
    { label: "Rouvrir", to: "in_progress" },
    { label: "Remettre à faire", to: "todo" },
  ],
};

export default function TaskBoard({
  projectId,
  tasks,
}: {
  projectId: number;
  tasks: BoardTask[];
}) {
  const [optimisticTasks, apply] = useOptimistic(
    tasks,
    (state: BoardTask[], action: Action) =>
      action.type === "move"
        ? state.map((t) =>
            t.id === action.id ? { ...t, status: action.status } : t,
          )
        : state.filter((t) => t.id !== action.id),
  );
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: Action, request: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      apply(action);
      try {
        await request();
      } catch {
        setError("La modification n’a pas pu être enregistrée. Réessaie.");
      }
    });
  }

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        {error && (
          <p role="alert" className="mb-4 text-sm text-late">
            {error}
          </p>
        )}

        <div className="stagger grid gap-8 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const items = optimisticTasks.filter(
              (t) => t.status === col.status,
            );

            return (
              <section
                key={col.status}
                aria-label={col.label}
                className="rounded-lg bg-line/40 p-3"
              >
                <h2 className="flex items-center gap-2 px-1 pb-1 text-sm font-medium">
                  <span
                    className={`size-2 rounded-full ${col.dot}`}
                    aria-hidden="true"
                  />
                  {col.label}
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${col.chip}`}
                  >
                    {items.length}
                  </span>
                </h2>

                {items.length === 0 && (
                  <p className="mt-3 text-sm text-muted">Aucune tâche</p>
                )}

                <ul className="mt-3 space-y-2">
                  {items.map((t) => {
                    const priority = PRIORITY[t.priority] ?? PRIORITY[2];
                    const overdue = t.duePast && t.status !== "done";

                    return (
                      <motion.li
                        key={t.id}
                        layout
                        layoutId={`task-${t.id}`}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 38,
                        }}
                        className="rounded-[4px] border border-l-[3px] border-line bg-paper p-3 shadow-[0_1px_2px_rgb(16_24_40/0.06)] ${priority.edge}"
                      >
                        <p className="font-medium">{t.title}</p>

                        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                          <span>Priorité {priority.label.toLowerCase()}</span>
                          {t.dueDate && (
                            <span
                              className={overdue ? "font-medium text-late" : ""}
                            >
                              {overdue
                                ? "En retard, échéance le "
                                : "Échéance le "}
                              {new Date(t.dueDate).toLocaleDateString("fr-FR", {
                                timeZone: "UTC",
                              })}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          {MOVES[t.status].map((m) => (
                            <button
                              key={m.to}
                              type="button"
                              onClick={() =>
                                run(
                                  { type: "move", id: t.id, status: m.to },
                                  () => setTaskStatus(t.id, projectId, m.to),
                                )
                              }
                              className="font-medium text-accent transition-colors hover:text-accent-hover hover:underline"
                            >
                              {m.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              run({ type: "remove", id: t.id }, () =>
                                deleteTask(t.id, projectId),
                              )
                            }
                            className="ml-auto text-muted transition-colors hover:text-late"
                          >
                            Supprimer
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
