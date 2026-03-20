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
import { useGetActiveLaboratoriesQuery } from "@/types/generated/graphql";
import type { LabFilter } from "@/types/generated/graphql";

interface LabFilterBarProps {
  onApply: (filter: LabFilter | undefined) => void;
}

const PLACEHOLDER = "__all__";

export function LabFilterBar({ onApply }: LabFilterBarProps) {
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [labCode, setLabCode] = useState("");
  const [facilityMflCode, setFacilityMflCode] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data } = useGetActiveLaboratoriesQuery();
  const labs = data?.activeLaboratories ?? [];

  const provinces = useMemo(
    () =>
      [...new Set(labs.map((l) => l.province).filter(Boolean) as string[])].sort(),
    [labs]
  );

  const districts = useMemo(() => {
    const source = province ? labs.filter((l) => l.province === province) : labs;
    return [...new Set(source.map((l) => l.district).filter(Boolean) as string[])].sort();
  }, [labs, province]);

  const filteredLabs = useMemo(() => {
    return labs.filter((l) => {
      if (province && l.province !== province) return false;
      if (district && l.district !== district) return false;
      return true;
    });
  }, [labs, province, district]);

  function handleProvinceChange(val: string) {
    setProvince(val === PLACEHOLDER ? "" : val);
    setDistrict("");
    setLabCode("");
  }

  function handleDistrictChange(val: string) {
    setDistrict(val === PLACEHOLDER ? "" : val);
    setLabCode("");
  }

  function handleApply() {
    const f: LabFilter = {};
    if (province) f.province = province;
    if (district) f.district = district;
    if (labCode) f.labCode = labCode;
    if (facilityMflCode.trim()) f.facilityMflCode = facilityMflCode.trim();
    if (from) f.from = from;
    if (to) f.to = to;
    onApply(Object.keys(f).length > 0 ? f : undefined);
  }

  function handleReset() {
    setProvince("");
    setDistrict("");
    setLabCode("");
    setFacilityMflCode("");
    setFrom("");
    setTo("");
    onApply(undefined);
  }

  const hasActiveFilter = !!(province || district || labCode || facilityMflCode || from || to);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/60 px-6 py-3 shrink-0">
      <Filter className="h-4 w-4 text-muted-foreground shrink-0" />

      {/* Province */}
      <Select value={province || PLACEHOLDER} onValueChange={handleProvinceChange}>
        <SelectTrigger className="h-8 w-40 text-sm">
          <SelectValue placeholder="All provinces" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLACEHOLDER}>All provinces</SelectItem>
          {provinces.map((p) => (
            <SelectItem key={p} value={p}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* District */}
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
            <SelectItem key={d} value={d}>{d}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Laboratory */}
      <Select
        value={labCode || PLACEHOLDER}
        onValueChange={(val) => setLabCode(val === PLACEHOLDER ? "" : val)}
        disabled={filteredLabs.length === 0}
      >
        <SelectTrigger className="h-8 w-52 text-sm">
          <SelectValue placeholder="All laboratories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLACEHOLDER}>All laboratories</SelectItem>
          {filteredLabs.map((l) => (
            <SelectItem key={l.labCode} value={l.labCode}>
              {l.labName ?? l.labCode}
              {l.type && (
                <span className="ml-1.5 text-muted-foreground text-xs">· {l.type}</span>
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Facility MFL code — free text */}
      <Input
        value={facilityMflCode}
        onChange={(e) => setFacilityMflCode(e.target.value)}
        placeholder="Facility MFL code"
        className="h-8 w-36 text-sm"
        aria-label="Requesting facility MFL code"
      />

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

      <Button size="sm" onClick={handleApply} className="h-8">Apply</Button>

      {hasActiveFilter && (
        <Button
          size="sm"
          variant="ghost"
          onClick={handleReset}
          className="h-8 gap-1 text-muted-foreground"
        >
          <X className="h-3 w-3" /> Reset
        </Button>
      )}
    </div>
  );
}
