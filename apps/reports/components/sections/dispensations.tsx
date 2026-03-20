"use client";

import { AlertCircle, Clock, Package, TrendingUp } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetDispensationStatsQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}%`);
const fmtDays = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}d`);
const AXIS = { fontSize: 11, fill: "oklch(0.58 0.08 295)" } as const;
const GRID = "oklch(0.21 0.06 295)";
const TT = { background: "oklch(0.12 0.045 295)", border: "1px solid oklch(0.21 0.06 295)", borderRadius: "8px", fontSize: "12px" };

export function DispensationsSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetDispensationStatsQuery({ filter });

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
        Failed to load dispensation data.
      </div>
    );
  }

  const d = data?.dispensationStats;
  const trendData = d?.trend?.map(p => ({ date: String(p.date), value: Number(p.value) })) ?? [];
  const drugData = d?.topDispensedDrugs?.map(r => ({ name: r.drugCode, qty: Number(r.totalQuantity ?? 0) })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Dispensations" value={fmt(d?.total)} icon={Package} highlight />
        <StatCard label="Fulfillment Rate" value={fmtPct(d?.fulfillmentRate)} icon={TrendingUp} description="% of prescriptions dispensed" />
        <StatCard label="Avg Days to Fulfill" value={fmtDays(d?.avgDaysToFulfillment)} icon={Clock} description="prescription → dispensation" />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Daily Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="date" tick={AXIS} tickFormatter={(d) => new Date(d).toLocaleDateString("en", { month: "short", day: "numeric" })} />
            <YAxis tick={AXIS} />
            <Tooltip contentStyle={TT} />
            <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Dispensations" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">Top Dispensed Drugs by Quantity</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={drugData} layout="vertical" margin={{ left: 20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
            <XAxis type="number" tick={AXIS} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.58 0.08 295)" }} width={80} />
            <Tooltip contentStyle={TT} />
            <Bar dataKey="qty" fill="#6d28d9" radius={[0, 4, 4, 0]} name="Quantity" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
