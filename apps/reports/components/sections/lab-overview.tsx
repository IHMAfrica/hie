"use client";

import { AlertCircle, CheckCircle2, Clock, FlaskConical, InboxIcon, TestTube, TrendingUp, Users } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import {
  useGetLabOverviewQuery,
  useGetLabOrderTrendQuery,
  useGetLabResultTrendQuery,
} from "@/types/generated/graphql";
import type { LabFilter } from "@/types/generated/graphql";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}%`);
const fmtDays = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)} days`);
const AXIS = { fontSize: 11, fill: "oklch(0.55 0.1 195)" } as const;
const GRID = "oklch(0.22 0.06 195)";
const TT = { background: "oklch(0.12 0.06 195)", border: "1px solid oklch(0.22 0.08 195)", borderRadius: "8px", fontSize: "12px" };

export function LabOverviewSection({ filter }: { filter?: LabFilter }) {
  const { data, isLoading, error } = useGetLabOverviewQuery({ filter });
  const { data: orderTrend } = useGetLabOrderTrendQuery({ filter });
  const { data: resultTrend } = useGetLabResultTrendQuery({ filter });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-56 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load lab overview data. Check your connection and try again.
      </div>
    );
  }

  const d = data?.labOverview;

  if (!d) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
        <InboxIcon className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">No lab overview data available</p>
        <p className="text-xs text-muted-foreground/60">
          Data will appear here once the laboratory system has processed records.
        </p>
      </div>
    );
  }

  // Merge order + result trend onto common dates
  const orderMap = new Map(
    (orderTrend?.labOrderTrend ?? []).map((p) => [String(p.date), Number(p.value)])
  );
  const resultMap = new Map(
    (resultTrend?.labResultTrend ?? []).map((p) => [String(p.date), Number(p.value)])
  );
  const allDates = [...new Set([...orderMap.keys(), ...resultMap.keys()])].sort();
  const trendData = allDates.map((date) => ({
    date,
    orders: orderMap.get(date) ?? 0,
    results: resultMap.get(date) ?? 0,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Orders" value={fmt(d?.totalOrders)} icon={FlaskConical} highlight />
        <StatCard label="Total Results" value={fmt(d?.totalResults)} icon={TestTube} highlight />
        <StatCard label="Patients with Orders" value={fmt(d?.totalPatients)} icon={Users} />
        <StatCard label="Result Rate" value={fmtPct(d?.resultRate)} icon={TrendingUp} highlight description="% of orders with a result" />
        <StatCard label="Avg Turnaround" value={fmtDays(d?.avgTurnaroundDays)} icon={Clock} description="order to result received" />
        <StatCard label="Ack Success Rate" value={fmtPct(d?.ackSuccessRate)} icon={CheckCircle2} />
      </div>

      {trendData.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            Daily Orders vs Results Trend
          </h3>
          <ResponsiveContainer width="100%" height={220}>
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
              <Legend iconSize={10} />
              <Line type="monotone" dataKey="orders" stroke="#06b6d4" strokeWidth={2} dot={false} name="Orders" />
              <Line type="monotone" dataKey="results" stroke="#0891b2" strokeWidth={2} dot={false} name="Results" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
