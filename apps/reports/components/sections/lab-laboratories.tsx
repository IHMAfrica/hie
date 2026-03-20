"use client";

import { AlertCircle, Building2, MapPin, Map as MapIcon, FlaskConical } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Badge } from "@workspace/ui/components/badge";
import { useGetActiveLaboratoriesQuery, useGetLabOrderStatsQuery } from "@/types/generated/graphql";
import type { LabFilter } from "@/types/generated/graphql";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const AXIS = { fontSize: 10, fill: "oklch(0.55 0.1 195)" } as const;
const TT = { background: "oklch(0.12 0.06 195)", border: "1px solid oklch(0.22 0.08 195)", borderRadius: "8px", fontSize: "12px" };

export function LabLaboratoriesSection({ filter }: { filter?: LabFilter }) {
  const { data: labData, isLoading: labLoading, error: labError } = useGetActiveLaboratoriesQuery();
  const { data: orderData, isLoading: orderLoading, error: orderError } = useGetLabOrderStatsQuery({ filter });

  if (labLoading || orderLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (labError || orderError) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load laboratory data.
      </div>
    );
  }

  const labs = labData?.activeLaboratories ?? [];

  // Build a lookup: labCode → labName
  const nameMap = new Map(labs.map((l) => [l.labCode, l.labName ?? l.labCode]));

  // Group labs by province
  const byProvince = labs.reduce<Record<string, typeof labs>>((acc, l) => {
    const key = l.province ?? "Unknown Province";
    if (!acc[key]) acc[key] = [];
    acc[key].push(l);
    return acc;
  }, {});
  const provinceKeys = Object.keys(byProvince).sort();

  // Chart data: orders by lab from the order stats
  const byLab = (orderData?.labOrderStats?.byLab ?? [])
    .map((l) => ({ name: nameMap.get(l.labCode) ?? l.labCode, code: l.labCode, count: Number(l.count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      {/* Labs grouped by province */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Active Laboratories
          <span className="ml-2 font-mono text-cyan-400">{labs.length}</span>
        </h3>

        {labs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No laboratories found.</p>
        ) : (
          <div className="flex flex-col gap-5">
            {provinceKeys.map((prov) => (
              <div key={prov}>
                <div className="flex items-center gap-1.5 mb-2">
                  <MapIcon className="h-3.5 w-3.5 text-cyan-400/70" />
                  <span className="text-xs font-semibold text-cyan-400/80 uppercase tracking-wider">
                    {prov}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {byProvince[prov].map((l) => (
                    <Badge
                      key={l.labCode}
                      variant="secondary"
                      className="gap-1.5 text-xs py-1 px-2.5 flex-col items-start h-auto"
                    >
                      <span className="flex items-center gap-1.5">
                        <FlaskConical className="h-3 w-3 shrink-0 text-cyan-400" />
                        <span className="font-medium">{l.labName ?? l.labCode}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-muted-foreground font-mono text-[10px]">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        {l.district && <span>{l.district} · </span>}
                        {l.labCode}
                        {l.type && <span> · {l.type}</span>}
                      </span>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orders by lab chart */}
      {byLab.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            Top 10 Laboratories by Orders
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byLab} layout="vertical" margin={{ left: 16, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.06 195)" horizontal={false} />
              <XAxis type="number" tick={AXIS} tickFormatter={(v) => fmt(v)} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 9, fill: "oklch(0.55 0.1 195)" }}
                width={120}
              />
              <Tooltip
                contentStyle={TT}
                formatter={(v: number) => fmt(v)}
                labelFormatter={(label) => {
                  const entry = byLab.find((d) => d.name === label);
                  return entry ? `${label} (${entry.code})` : label;
                }}
              />
              <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
