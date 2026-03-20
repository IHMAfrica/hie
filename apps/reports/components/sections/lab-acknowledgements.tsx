"use client";

import { AlertCircle, CheckCircle2, InboxIcon, MessageSquare, XCircle } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetLabAckStatsQuery } from "@/types/generated/graphql";
import type { LabFilter } from "@/types/generated/graphql";
import {
  PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}%`);
const AXIS = { fontSize: 10, fill: "oklch(0.55 0.1 195)" } as const;
const GRID = "oklch(0.22 0.06 195)";
const TT = { background: "oklch(0.12 0.06 195)", border: "1px solid oklch(0.22 0.08 195)", borderRadius: "8px", fontSize: "12px" };
const ACK_COLORS = { accepted: "#06b6d4", errored: "#f59e0b", rejected: "#ef4444" };

export function LabAcknowledgementsSection({ filter }: { filter?: LabFilter }) {
  const { data, isLoading, error } = useGetLabAckStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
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
        Failed to load lab acknowledgement data.
      </div>
    );
  }

  const d = data?.labAckStats;

  if (!d) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
        <InboxIcon className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">No acknowledgement data available</p>
        <p className="text-xs text-muted-foreground/60">Data will appear here once messages have been acknowledged.</p>
      </div>
    );
  }

  const pieData = [
    { name: "Accepted (AA)", value: Number(d?.accepted ?? 0), color: ACK_COLORS.accepted },
    { name: "Errored (AE)", value: Number(d?.errored ?? 0), color: ACK_COLORS.errored },
    { name: "Rejected (AR)", value: Number(d?.rejected ?? 0), color: ACK_COLORS.rejected },
  ].filter((s) => s.value > 0);

  const msgTypeData = (d?.byMessageType ?? []).map((m) => ({
    name: m.messageType,
    accepted: Number(m.accepted),
    errored: Number(m.errored),
    rejected: Number(m.rejected),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Messages" value={fmt(d?.total)} icon={MessageSquare} />
        <StatCard label="Success Rate" value={fmtPct(d?.successRate)} icon={CheckCircle2} highlight description="% acknowledged (AA)" />
        <StatCard label="Accepted (AA)" value={fmt(d?.accepted)} icon={CheckCircle2} />
        <StatCard label="Errored / Rejected" value={`${fmt(d?.errored)} / ${fmt(d?.rejected)}`} icon={XCircle} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {pieData.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
              Outcome Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend iconSize={10} />
                <Tooltip contentStyle={TT} formatter={(v: number) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {msgTypeData.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
              By Message Type
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={msgTypeData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="name" tick={AXIS} />
                <YAxis tick={AXIS} />
                <Tooltip contentStyle={TT} formatter={(v: number) => fmt(v)} />
                <Bar dataKey="accepted" stackId="a" fill={ACK_COLORS.accepted} name="Accepted" />
                <Bar dataKey="errored" stackId="a" fill={ACK_COLORS.errored} name="Errored" />
                <Bar dataKey="rejected" stackId="a" fill={ACK_COLORS.rejected} name="Rejected" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
