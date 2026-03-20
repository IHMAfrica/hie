"use client";

import { AlertCircle, CheckCircle2, Clock, TrendingUp, XCircle } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetFulfillmentStatsQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => `${Number(n).toFixed(1)}%`;
const fmtDays = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)} days`);
const AXIS = { fontSize: 10, fill: "oklch(0.58 0.08 295)" } as const;
const TT = { background: "oklch(0.12 0.045 295)", border: "1px solid oklch(0.21 0.06 295)", borderRadius: "8px", fontSize: "12px" };

export function FulfillmentSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetFulfillmentStatsQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load fulfillment data.
      </div>
    );
  }

  const d = data?.fulfillmentStats;
  const drugData = (d?.byDrug ?? [])
    .map(dr => ({
      name: dr.drugCode,
      rate: Number(dr.fulfillmentRate),
      prescribed: Number(dr.totalPrescribed),
      dispensed: Number(dr.totalDispensed),
    }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 12);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Prescriptions" value={fmt(d?.totalPrescriptions)} icon={TrendingUp} />
        <StatCard label="Fulfilled" value={fmt(d?.totalFulfilled)} icon={CheckCircle2} highlight />
        <StatCard label="Unfulfilled" value={fmt(d?.unfulfilled)} icon={XCircle} />
        <StatCard label="Fulfillment Rate" value={fmtPct(d?.fulfillmentRate)} icon={TrendingUp} highlight />
      </div>

      {d?.avgDaysToFulfillment != null && (
        <StatCard
          label="Avg Days to Fulfillment"
          value={fmtDays(d.avgDaysToFulfillment)}
          icon={Clock}
          description="average across all drugs"
          className="max-w-xs"
        />
      )}

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Fulfillment Rate by Drug (top 12)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={drugData} layout="vertical" margin={{ left: 10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.21 0.06 295)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={AXIS} tickFormatter={(v) => `${v}%`} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: "oklch(0.58 0.08 295)" }} width={70} />
            <Tooltip contentStyle={TT} formatter={(v: number) => `${v.toFixed(1)}%`} />
            <Bar dataKey="rate" radius={[0, 4, 4, 0]} name="Fulfillment Rate">
              {drugData.map((entry, i) => (
                <Cell key={i} fill={entry.rate >= 80 ? "#8b5cf6" : entry.rate >= 50 ? "#a78bfa" : "#6d28d9"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
