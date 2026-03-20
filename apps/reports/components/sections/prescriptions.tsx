"use client";

import { Activity, AlertCircle, ClipboardList, Pill } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetPrescriptionStatsQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const AXIS = { fontSize: 11, fill: "oklch(0.58 0.08 295)" } as const;
const GRID = "oklch(0.21 0.06 295)";
const TT = { background: "oklch(0.12 0.045 295)", border: "1px solid oklch(0.21 0.06 295)", borderRadius: "8px", fontSize: "12px" };

export function PrescriptionsSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetPrescriptionStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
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
        Failed to load prescription data.
      </div>
    );
  }

  const d = data?.prescriptionStats;
  const trendData = d?.trend?.map(p => ({ date: String(p.date), value: Number(p.value) })) ?? [];
  const regimenData = d?.topRegimens?.map(r => ({ name: r.regimenCode, count: Number(r.count) })) ?? [];
  const drugData = d?.topDrugs?.map(r => ({ name: r.drugCode, count: Number(r.count) })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total" value={fmt(d?.total)} icon={ClipboardList} highlight />
        <StatCard label="ARV" value={fmt(d?.arvCount)} icon={Pill} />
        <StatCard label="Essential Medicines" value={fmt(d?.emCount)} icon={Activity} />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Daily Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="date" tick={AXIS} tickFormatter={(d) => new Date(d).toLocaleDateString("en", { month: "short", day: "numeric" })} />
            <YAxis tick={AXIS} />
            <Tooltip contentStyle={TT} />
            <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Prescriptions" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Top ARV Regimens</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={regimenData} layout="vertical" margin={{ left: 20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
              <XAxis type="number" tick={AXIS} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.58 0.08 295)" }} width={80} />
              <Tooltip contentStyle={TT} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Top EM Drugs</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={drugData} layout="vertical" margin={{ left: 20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
              <XAxis type="number" tick={AXIS} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.58 0.08 295)" }} width={80} />
              <Tooltip contentStyle={TT} />
              <Bar dataKey="count" fill="#a78bfa" radius={[0, 4, 4, 0]} name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
