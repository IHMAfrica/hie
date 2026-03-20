"use client";

import { AlertCircle, Clock, InboxIcon, TestTube, TrendingUp } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetLabResultStatsQuery } from "@/types/generated/graphql";
import type { LabFilter } from "@/types/generated/graphql";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}%`);
const fmtDays = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)} days`);
const AXIS = { fontSize: 10, fill: "oklch(0.55 0.1 195)" } as const;
const GRID = "oklch(0.22 0.06 195)";
const TT = { background: "oklch(0.12 0.06 195)", border: "1px solid oklch(0.22 0.08 195)", borderRadius: "8px", fontSize: "12px" };

export function LabResultsSection({ filter }: { filter?: LabFilter }) {
  const { data, isLoading, error } = useGetLabResultStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load lab result data.
      </div>
    );
  }

  const d = data?.labResultStats;

  if (!d) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
        <InboxIcon className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">No lab result data available</p>
        <p className="text-xs text-muted-foreground/60">Data will appear here once results have been received.</p>
      </div>
    );
  }

  const trendData = d?.trend?.map((p) => ({ date: String(p.date), value: Number(p.value) })) ?? [];
  const topTests = d?.topTests?.map((t) => ({ name: t.testName || t.testCode, count: Number(t.count) })) ?? [];
  const byLab = d?.byLab?.map((l) => ({ name: l.labCode, count: Number(l.count) }))
    .sort((a, b) => b.count - a.count).slice(0, 10) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Results" value={fmt(d?.total)} icon={TestTube} highlight />
        <StatCard label="Result Rate" value={fmtPct(d?.resultRate)} icon={TrendingUp} highlight description="% of orders with a result" />
        <StatCard label="Avg Turnaround" value={fmtDays(d?.avgTurnaroundDays)} icon={Clock} description="order placed to result received" />
      </div>

      {trendData.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            Daily Result Volume
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
              <XAxis
                dataKey="date"
                tick={AXIS}
                tickFormatter={(d) =>
                  new Date(d).toLocaleDateString("en", { month: "short", day: "numeric" })
                }
              />
              <YAxis tick={AXIS} />
              <Tooltip contentStyle={TT} />
              <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} dot={false} name="Results" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {topTests.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
              Top Reported Tests
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topTests} layout="vertical" margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                <XAxis type="number" tick={AXIS} tickFormatter={(v) => fmt(v)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: "oklch(0.55 0.1 195)" }} width={100} />
                <Tooltip contentStyle={TT} formatter={(v: number) => fmt(v)} />
                <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Results" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {byLab.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
              Results by Laboratory
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byLab} layout="vertical" margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                <XAxis type="number" tick={AXIS} tickFormatter={(v) => fmt(v)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: "oklch(0.55 0.1 195)" }} width={80} />
                <Tooltip contentStyle={TT} formatter={(v: number) => fmt(v)} />
                <Bar dataKey="count" fill="#0891b2" radius={[0, 4, 4, 0]} name="Results" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
