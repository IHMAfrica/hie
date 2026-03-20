"use client";

import { AlertCircle, Building2, MapPin, Map as MapIcon } from "lucide-react";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Badge } from "@workspace/ui/components/badge";
import { useGetFacilitiesQuery, useGetFacilityDailySummariesQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

const fmt = (n: unknown) => Number(n).toLocaleString();
const AXIS = { fontSize: 10, fill: "oklch(0.58 0.08 295)" } as const;
const TT = {
  background: "oklch(0.12 0.045 295)",
  border: "1px solid oklch(0.21 0.06 295)",
  borderRadius: "8px",
  fontSize: "12px",
};

export function FacilitiesSection({ filter }: { filter?: DateRangeFilter }) {
  const { data: facData, isLoading: facLoading, error: facError } = useGetFacilitiesQuery();
  const { data: summData, isLoading: summLoading, error: summError } =
    useGetFacilityDailySummariesQuery({ filter });

  if (facLoading || summLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (facError || summError) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Failed to load facility data.
      </div>
    );
  }

  const facilities = facData?.facilities ?? [];

  // Build a lookup: hmisCode → facilityName (for chart labels)
  const nameMap = new Map(
    facilities.map((f) => [f.hmisCode, f.facilityName ?? f.hmisCode])
  );

  // Group by province for the facility list panel
  const byProvince = facilities.reduce<Record<string, typeof facilities>>((acc, f) => {
    const key = f.province ?? "Unknown Province";
    if (!acc[key]) acc[key] = [];
    acc[key].push(f);
    return acc;
  }, {});

  const provinceKeys = Object.keys(byProvince).sort();

  // Aggregate daily summaries by facility
  const aggregated = (summData?.facilityDailySummaries ?? []).reduce<
    Record<string, { prescriptions: number; dispensations: number; profiles: number }>
  >((acc, s) => {
    const code = s.facilityHmisCode;
    if (!acc[code]) acc[code] = { prescriptions: 0, dispensations: 0, profiles: 0 };
    acc[code].prescriptions += Number(s.totalPrescriptions);
    acc[code].dispensations += Number(s.totalDispensations);
    acc[code].profiles += Number(s.totalProfiles);
    return acc;
  }, {});

  const summaryData = Object.entries(aggregated)
    .map(([code, v]) => ({ name: nameMap.get(code) ?? code, code, ...v }))
    .sort((a, b) => b.prescriptions - a.prescriptions)
    .slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      {/* Facility list grouped by province */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Active Facilities
          <span className="ml-2 font-mono text-primary">{facilities.length}</span>
        </h3>

        {facilities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No facilities found.</p>
        ) : (
          <div className="flex flex-col gap-5">
            {provinceKeys.map((prov) => (
              <div key={prov}>
                <div className="flex items-center gap-1.5 mb-2">
                  <MapIcon className="h-3.5 w-3.5 text-primary/70" />
                  <span className="text-xs font-semibold text-primary/80 uppercase tracking-wider">
                    {prov}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {byProvince[prov].map((f) => (
                    <Badge
                      key={f.hmisCode}
                      variant="secondary"
                      className="gap-1.5 text-xs py-1 px-2.5 flex-col items-start h-auto"
                    >
                      <span className="flex items-center gap-1.5">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="font-medium">
                          {f.facilityName ?? f.hmisCode}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 text-muted-foreground font-mono text-[10px]">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        {f.district && <span>{f.district} · </span>}
                        {f.hmisCode}
                        {f.mflCode && <span> · MFL {f.mflCode}</span>}
                      </span>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity chart */}
      {summaryData.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            Top 10 Facilities by Prescriptions (aggregated)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summaryData} layout="vertical" margin={{ left: 16, right: 16 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.21 0.06 295)"
                horizontal={false}
              />
              <XAxis type="number" tick={AXIS} tickFormatter={(v) => fmt(v)} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 9, fill: "oklch(0.58 0.08 295)" }}
                width={120}
              />
              <Tooltip
                contentStyle={TT}
                formatter={(v: number) => fmt(v)}
                labelFormatter={(label) => {
                  const entry = summaryData.find((d) => d.name === label);
                  return entry ? `${label} (${entry.code})` : label;
                }}
              />
              <Bar
                dataKey="prescriptions"
                fill="#8b5cf6"
                radius={[0, 4, 4, 0]}
                name="Prescriptions"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
