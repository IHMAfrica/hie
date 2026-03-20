"use client";

import { AlertCircle, Users } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetPatientStatsQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const COLORS = ["#8b5cf6", "#a78bfa", "#6d28d9", "#c4b5fd", "#4c1d95"];
const AXIS = { fontSize: 11, fill: "oklch(0.58 0.08 295)" } as const;
const GRID = "oklch(0.21 0.06 295)";
const TT = { background: "oklch(0.12 0.045 295)", border: "1px solid oklch(0.21 0.06 295)", borderRadius: "8px", fontSize: "12px" };

export function PatientsSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetPatientStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-28 w-64 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load patient data.
      </div>
    );
  }

  const d = data?.patientStats;
  const trendData = d?.registrationTrend?.map(p => ({ date: String(p.date), value: Number(p.value) })) ?? [];
  const sexData = d?.bySex?.map(s => ({ name: s.sex, value: Number(s.count) })) ?? [];
  const ageData = d?.byAgeGroup?.map(a => ({ name: a.ageGroup, count: Number(a.count) })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <StatCard label="Total Patients" value={fmt(d?.total)} icon={Users} highlight className="max-w-xs" />

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Daily Registration Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="date" tick={AXIS} tickFormatter={(d) => new Date(d).toLocaleDateString("en", { month: "short", day: "numeric" })} />
            <YAxis tick={AXIS} />
            <Tooltip contentStyle={TT} />
            <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Registrations" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">By Sex</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={sexData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {sexData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend iconSize={10} />
              <Tooltip contentStyle={TT} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">By Age Group</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ageData} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.58 0.08 295)" }} />
              <YAxis tick={AXIS} />
              <Tooltip contentStyle={TT} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Patients" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
