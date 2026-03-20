"use client";

import type { PagedResponse } from "@/lib/lis-api";
import { useGetFacilityLabMaps, useGetLaboratories, useGetLaboratoryTests, useGetLabTypes, useGetTests } from "@/lib/lis-api";
import { ArrowRight, Building2, GitMerge, MapPin, Tag, TestTube2 } from "lucide-react";
import Link from "next/link";

function StatCard({
  label,
  icon: Icon,
  iconColor,
  iconBg,
  href,
  data,
  loading,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  href: string;
  data?: PagedResponse;
  loading: boolean;
}) {
  const total = data?.totalElements ?? 0;

  return (
    <Link
      href={href}
      className="group bg-white rounded-xl border border-[#E5E7EB] p-5 hover:border-[#D1D5DB] hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        </div>
        <ArrowRight className="h-4 w-4 text-[#D1D5DB] group-hover:text-[#9CA3AF] group-hover:translate-x-0.5 transition-all" />
      </div>
      <p className="text-2xl font-bold text-[#121212] mb-0.5">
        {loading ? (
          <span className="inline-block h-7 w-12 bg-[#E5E7EB] rounded animate-pulse" />
        ) : (
          total.toLocaleString()
        )}
      </p>
      <p className="text-sm text-[#6B7280]">{label}</p>
    </Link>
  );
}

export default function LisOverviewPage() {
  const { data: labs, isLoading: labsLoading } = useGetLaboratories({ size: 1 });
  const { data: labTypes, isLoading: labTypesLoading } = useGetLabTypes({ size: 1 });
  const { data: tests, isLoading: testsLoading } = useGetTests({ size: 1 });
  const { data: labTests, isLoading: labTestsLoading } = useGetLaboratoryTests({ size: 1 });
  const { data: facilityMaps, isLoading: facilityMapsLoading } = useGetFacilityLabMaps({ size: 1 });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] mb-1">
          Laboratory Information System
        </p>
        <h1 className="text-2xl font-bold text-[#121212]">Overview</h1>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        <StatCard
          label="Laboratories"
          icon={Building2}
          iconColor="text-[#F5A623]"
          iconBg="bg-[#F5A623]/12"
          href="/lis/laboratories"
          data={labs as PagedResponse}
          loading={labsLoading}
        />
        <StatCard
          label="Lab Types"
          icon={Tag}
          iconColor="text-[#1C2340]"
          iconBg="bg-[#1C2340]/10"
          href="/lis/lab-types"
          data={labTypes as PagedResponse}
          loading={labTypesLoading}
        />
        <StatCard
          label="Tests"
          icon={TestTube2}
          iconColor="text-[#2DCCB0]"
          iconBg="bg-[#2DCCB0]/12"
          href="/lis/tests"
          data={tests as PagedResponse}
          loading={testsLoading}
        />
        <StatCard
          label="Lab Assignments"
          icon={GitMerge}
          iconColor="text-[#F5A623]"
          iconBg="bg-[#F5A623]/12"
          href="/lis/lab-assignments"
          data={labTests as PagedResponse}
          loading={labTestsLoading}
        />
        <StatCard
          label="Facility Mappings"
          icon={MapPin}
          iconColor="text-[#EF4D3E]"
          iconBg="bg-[#EF4D3E]/10"
          href="/lis/facility-maps"
          data={facilityMaps as PagedResponse}
          loading={facilityMapsLoading}
        />
      </div>
    </div>
  );
}
