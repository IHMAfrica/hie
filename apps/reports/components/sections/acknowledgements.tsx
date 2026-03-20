"use client";

import { AlertCircle, CheckCircle2, MessageSquare, TrendingUp, XCircle } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetAcknowledgementStatsQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => `${Number(n).toFixed(1)}%`;
const AXIS = { fontSize: 11, fill: "oklch(0.58 0.08 295)" } as const;
const TT = { background: "oklch(0.12 0.045 295)", border: "1px solid oklch(0.21 0.06 295)", borderRadius: "8px", fontSize: "12px" };
const PIE_COLORS = ["#8b5cf6", "#ef4444", "#f97316"];

export function AcknowledgementsSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetAcknowledgementStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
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
        Failed to load acknowledgement data.
      </div>
    );
  }

  const d = data?.acknowledgementStats;
  const breakdown = [
    { name: "Accepted (AA)", value: Number(d?.accepted ?? 0) },
    { name: "Errored (AE)", value: Number(d?.errored ?? 0) },
    { name: "Rejected (AR)", value: Number(d?.rejected ?? 0) },
  ];
  const msgTypeData = d?.byMessageType?.map(m => ({
    name: m.messageType,
    accepted: Number(m.accepted),
    errored: Number(m.errored),
    rejected: Number(m.rejected),
  })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total" value={fmt(d?.total)} icon={MessageSquare} />
        <StatCard label="Accepted (AA)" value={fmt(d?.accepted)} icon={CheckCircle2} highlight />
        <StatCard label="Errored (AE)" value={fmt(d?.errored)} icon={AlertCircle} />
        <StatCard label="Rejected (AR)" value={fmt(d?.rejected)} icon={XCircle} />
        <StatCard label="Success Rate" value={fmtPct(d?.successRate)} icon={TrendingUp} highlight />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Outcome Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={breakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75}
                label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {breakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Legend iconSize={10} />
              <Tooltip contentStyle={TT} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">By Message Type</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={msgTypeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.21 0.06 295)" />
              <XAxis dataKey="name" tick={AXIS} />
              <YAxis tick={AXIS} />
              <Tooltip contentStyle={TT} />
              <Bar dataKey="accepted" fill="#8b5cf6" name="Accepted" stackId="a" />
              <Bar dataKey="errored" fill="#ef4444" name="Errored" stackId="a" />
              <Bar dataKey="rejected" fill="#f97316" radius={[4, 4, 0, 0]} name="Rejected" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
