"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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

const STATUSES = [
  { key: "todo", label: "À faire", color: "#9ca3af" },
  { key: "in_progress", label: "En cours", color: "#3b82f6" },
  { key: "done", label: "Terminées", color: "#22c55e" },
] as const;

export function StatusChart({ data }: { data: ByStatus }) {
  const rows = STATUSES.map((s) => ({
    name: s.label,
    value: data[s.key],
    color: s.color,
  })).filter((r) => r.value > 0);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-gray-500">Aucune tâche pour le moment.</p>
    );
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={rows}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
          >
            {rows.map((r) => (
              <Cell key={r.name} fill={r.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProjectsChart({ data }: { data: ByProject[] }) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-gray-500">Aucun projet pour le moment.</p>
    );
  }

  const rows = data.map((p) => ({
    name: p.name,
    "À faire": p.todo,
    "En cours": p.in_progress,
    Terminées: p.done,
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="À faire" stackId="a" fill="#9ca3af" />
          <Bar dataKey="En cours" stackId="a" fill="#3b82f6" />
          <Bar dataKey="Terminées" stackId="a" fill="#22c55e" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
