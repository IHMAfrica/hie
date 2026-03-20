"use client";

import { useState, useMemo } from "react";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Filter, X } from "lucide-react";
import { useGetFacilitiesQuery } from "@/types/generated/graphql";
import type { DateRangeFilter } from "@/types/generated/graphql";

interface FilterBarProps {
  onApply: (filter: DateRangeFilter | undefined) => void;
}

const PLACEHOLDER = "__all__";

export function FilterBar({ onApply }: FilterBarProps) {
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [facilityCode, setFacilityCode] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data } = useGetFacilitiesQuery();
  const facilities = data?.facilities ?? [];

  // Unique provinces (sorted)
  const provinces = useMemo(
    () =>
      [...new Set(facilities.map((f) => f.province).filter(Boolean) as string[])].sort(),
    [facilities]
  );

  // Districts filtered by selected province (sorted)
  const districts = useMemo(() => {
    const source = province
      ? facilities.filter((f) => f.province === province)
      : facilities;
    return [...new Set(source.map((f) => f.district).filter(Boolean) as string[])].sort();
  }, [facilities, province]);

  // Facilities filtered by province + district
  const filteredFacilities = useMemo(() => {
    return facilities.filter((f) => {
      if (province && f.province !== province) return false;
      if (district && f.district !== district) return false;
      return true;
    });
  }, [facilities, province, district]);

  function handleProvinceChange(val: string) {
    const next = val === PLACEHOLDER ? "" : val;
    setProvince(next);
    // Reset narrower filters
    setDistrict("");
    setFacilityCode("");
  }

  function handleDistrictChange(val: string) {
    const next = val === PLACEHOLDER ? "" : val;
    setDistrict(next);
    // Reset narrower filter
    setFacilityCode("");
  }

  function handleFacilityChange(val: string) {
    setFacilityCode(val === PLACEHOLDER ? "" : val);
  }

  function handleApply() {
    const f: DateRangeFilter = {};
    if (province) f.province = province;
    if (district) f.district = district;
    if (facilityCode) f.facilityCode = facilityCode;
    if (from) f.from = from;
    if (to) f.to = to;
    onApply(Object.keys(f).length > 0 ? f : undefined);
  }

  function handleReset() {
    setProvince("");
    setDistrict("");
    setFacilityCode("");
    setFrom("");
    setTo("");
    onApply(undefined);
  }

  const hasActiveFilter = !!(province || district || facilityCode || from || to);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/60 px-6 py-3 shrink-0">
      <Filter className="h-4 w-4 text-muted-foreground shrink-0" />

      {/* Province */}
      <Select
        value={province || PLACEHOLDER}
        onValueChange={handleProvinceChange}
      >
        <SelectTrigger className="h-8 w-40 text-sm">
          <SelectValue placeholder="All provinces" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLACEHOLDER}>All provinces</SelectItem>
          {provinces.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* District — only enabled when provinces are loaded */}
      <Select
        value={district || PLACEHOLDER}
        onValueChange={handleDistrictChange}
        disabled={districts.length === 0}
      >
        <SelectTrigger className="h-8 w-40 text-sm">
          <SelectValue placeholder="All districts" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLACEHOLDER}>All districts</SelectItem>
          {districts.map((d) => (
            <SelectItem key={d} value={d}>
              {d}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Facility — filtered by province + district */}
      <Select
        value={facilityCode || PLACEHOLDER}
        onValueChange={handleFacilityChange}
        disabled={filteredFacilities.length === 0}
      >
        <SelectTrigger className="h-8 w-52 text-sm">
          <SelectValue placeholder="All facilities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLACEHOLDER}>All facilities</SelectItem>
          {filteredFacilities.map((f) => (
            <SelectItem key={f.hmisCode} value={f.hmisCode}>
              {f.facilityName ?? f.hmisCode}
              {f.mflCode ? (
                <span className="ml-1.5 text-muted-foreground font-mono text-xs">
                  · {f.hmisCode}
                </span>
              ) : null}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Date range */}
      <div className="flex items-center gap-1.5">
        <Input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="h-8 w-36 text-sm"
          aria-label="From date"
        />
        <span className="text-muted-foreground text-sm">→</span>
        <Input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="h-8 w-36 text-sm"
          aria-label="To date"
        />
      </div>

      <Button size="sm" onClick={handleApply} className="h-8">
        Apply
      </Button>

      {hasActiveFilter && (
        <Button
          size="sm"
          variant="ghost"
          onClick={handleReset}
          className="h-8 gap-1 text-muted-foreground"
        >
          <X className="h-3 w-3" />
          Reset
        </Button>
      )}
    </div>
  );
}
