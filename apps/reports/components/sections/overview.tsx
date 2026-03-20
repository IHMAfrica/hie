"use client";

import { Activity, AlertCircle, CheckCircle2, ClipboardList, Clock, Package, Pill, TrendingUp, Users } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { StatCard } from "@/components/stat-card";
import { useGetDashboardOverviewQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";

const fmt = (n: unknown) => Number(n).toLocaleString();
const fmtPct = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)}%`);
const fmtDays = (n: unknown) => (n == null ? "—" : `${Number(n).toFixed(1)} days`);

export function OverviewSection({ filter }: { filter?: DateRangeFilter }) {
  const { data, isLoading, error } = useGetDashboardOverviewQuery({ filter });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load overview data. Check your connection and try again.
      </div>
    );
  }

  const d = data?.dashboardOverview;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Total Patients" value={fmt(d?.totalPatients)} icon={Users} highlight />
      <StatCard label="Total Prescriptions" value={fmt(d?.totalPrescriptions)} icon={ClipboardList} />
      <StatCard label="Total Dispensations" value={fmt(d?.totalDispensations)} icon={Package} />
      <StatCard label="ARV Prescriptions" value={fmt(d?.totalArvPrescriptions)} icon={Pill} />
      <StatCard label="EM Prescriptions" value={fmt(d?.totalEmPrescriptions)} icon={Activity} />
      <StatCard label="Dispensation Rate" value={fmtPct(d?.dispensationFulfillmentRate)} icon={TrendingUp} highlight description="% of prescriptions dispensed" />
      <StatCard label="Ack Success Rate" value={fmtPct(d?.ackSuccessRate)} icon={CheckCircle2} highlight />
      <StatCard label="Avg Days to Fulfill" value={fmtDays(d?.avgDaysToFulfillment)} icon={Clock} description="prescription → dispensation" />
    </div>
  );
}
