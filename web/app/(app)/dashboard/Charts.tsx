"use client";

import { useReducedMotion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ByStatus = { todo: number; in_progress: number; done: number };
type ByProject = {
  id: number;
  name: string;
  todo: number;
  in_progress: number;
  done: number;
};

const KEYS = ["todo", "in_progress", "done"] as const;
const COLORS = { todo: "#98a2b3", in_progress: "#24508f", done: "#3f8f6b" };
const LABELS = { todo: "À faire", in_progress: "En cours", done: "Terminées" };

const tooltipStyle = {
  border: "1px solid #dde1e8",
  borderRadius: 4,
  boxShadow: "none",
  fontSize: 13,
};

export function StatusChart({ data }: { data: ByStatus }) {
  const reduce = useReducedMotion();
  const total = KEYS.reduce((sum, k) => sum + data[k], 0);

  if (total === 0) {
    return <p className="text-sm text-muted">Aucune tâche pour le moment.</p>;
  }

  const rows = KEYS.map((k) => ({
    key: k,
    name: LABELS[k],
    value: data[k],
  })).filter((r) => r.value > 0);

  return (
    <div className="flex flex-wrap items-center gap-8">
      <div className="relative size-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={2}
              stroke="none"
              isAnimationActive={!reduce}
              animationDuration={800}
            >
              {rows.map((r) => (
                <Cell key={r.key} fill={COLORS[r.key]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted">tâches</span>
        </div>
      </div>

      <ul className="space-y-2 text-sm">
        {KEYS.map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: COLORS[k] }}
              aria-hidden="true"
            />
            <span className="text-muted">{LABELS[k]}</span>
            <span className="ml-2 font-medium tabular-nums">{data[k]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectsChart({ data }: { data: ByProject[] }) {
  const reduce = useReducedMotion();

  if (data.length === 0) {
    return <p className="text-sm text-muted">Aucun projet pour le moment.</p>;
  }

  const rows = data.map((p) => ({
    name: p.name,
    todo: p.todo,
    in_progress: p.in_progress,
    done: p.done,
  }));

  return (
    <div style={{ height: Math.max(140, rows.length * 44 + 24) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 0, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid horizontal={false} stroke="#dde1e8" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#5b6577" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={140}
            tick={{ fontSize: 13, fill: "#1b2230" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: "#f5f6f8" }} contentStyle={tooltipStyle} />
          {KEYS.map((k) => (
            <Bar
              key={k}
              dataKey={k}
              name={LABELS[k]}
              stackId="tasks"
              fill={COLORS[k]}
              barSize={16}
              isAnimationActive={!reduce}
              animationDuration={800}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
