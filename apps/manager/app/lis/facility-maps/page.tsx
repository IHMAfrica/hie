"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, PowerOff, Power, MapPin, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetFacilityLabMaps,
  useCreateFacilityLabMap,
  useDeactivateFacilityLabMap,
  useGetFacilities,
  useGetLaboratoryTests,
  useGetLaboratories,
  useGetTests,
  useGetProvinces,
  useGetDistrictsByProvince,
  useGetFacilitiesByDistrict,
  useGetTestsByLab,
  getFacilityLabMapsQueryKey,
  type FacilityLaboratoryMapResponse,
  type FacilityResponse,
  type LaboratoryTestResponse,
  type LaboratoryResponse,
  type TestResponse,
  type ProvinceResponse,
  type DistrictResponse,
  type PagedResponse,
} from "@/lib/lis-api";
import { StatusBadge } from "@/components/status-badge";

const PAGE_SIZE = 20;

function getErrMsg(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "response" in e) {
    const r = (e as { response?: { data?: { message?: string } } }).response;
    if (r?.data?.message) return r.data.message;
  }
  return fallback;
}

const selectCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";
const selectDisabledCls = selectCls + " opacity-50 cursor-not-allowed";

function StepLabel({ n, label }: { n: number; label: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="h-4 w-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 text-[#F5A623]" style={{ background: "rgba(245,166,35,0.15)" }}>
        {n}
      </span>
      <label className="text-xs font-bold uppercase tracking-wide text-[#374151]">{label}</label>
    </div>
  );
}

export default function FacilityMapsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deactivating, setDeactivating] = useState<FacilityLaboratoryMapResponse | null>(null);

  const [filterProvId, setFilterProvId] = useState("");
  const [filterDistId, setFilterDistId] = useState("");
  const [filterFacId, setFilterFacId] = useState("");

  const [facProvId, setFacProvId] = useState("");
  const [facDistId, setFacDistId] = useState("");
  const [facilityId, setFacilityId] = useState("");

  const [labProvId, setLabProvId] = useState("");
  const [labDistId, setLabDistId] = useState("");
  const [laboratoryId, setLaboratoryId] = useState("");
  const [laboratoryTestId, setLaboratoryTestId] = useState("");

  const { data: pagedData, isLoading: pageLoading } = useGetFacilityLabMaps({ page, size: PAGE_SIZE });
  const pagedMaps = (pagedData as PagedResponse)?.content as FacilityLaboratoryMapResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  const { data: allMapsData, isLoading: allMapsLoading } = useGetFacilityLabMaps({ page: 0, size: 500 });

  const { data: allFacilitiesData } = useGetFacilities({ page: 0, size: 500 });
  const allFacilities = (allFacilitiesData as PagedResponse)?.content as FacilityResponse[] ?? [];

  const { data: allLabsData } = useGetLaboratories({ page: 0, size: 500 });
  const allLabs = (allLabsData as PagedResponse)?.content as LaboratoryResponse[] ?? [];

  const { data: allLabTestsData } = useGetLaboratoryTests({ page: 0, size: 500 });
  const allLabTests = (allLabTestsData as PagedResponse)?.content as LaboratoryTestResponse[] ?? [];

  const { data: allTestsData } = useGetTests({ page: 0, size: 500 });
  const allTests = (allTestsData as PagedResponse)?.content as TestResponse[] ?? [];

  const facilityDisplayMap = useMemo(() => new Map(allFacilities.map((f) => [f.id, f.name ?? f.mflCode ?? String(f.id)])), [allFacilities]);
  const labDisplayMap = useMemo(() => new Map(allLabs.map((l) => [l.id, l.labName ?? l.labCode ?? String(l.id)])), [allLabs]);
  const testDisplayMap = useMemo(() => new Map(allTests.map((t) => [t.id, t.name ?? String(t.id)])), [allTests]);

  const labTestLabel = (id?: string) => {
    const lt = allLabTests.find((t) => t.id === id);
    if (!lt) return `Assignment ${id}`;
    return `${labDisplayMap.get(lt.laboratoryId!) ?? `Lab #${lt.laboratoryId}`} → ${testDisplayMap.get(lt.testId!) ?? `Test #${lt.testId}`}`;
  };

  const { data: provincesData } = useGetProvinces({ page: 0, size: 100 });
  const provinces = (provincesData as PagedResponse)?.content as ProvinceResponse[] ?? [];

  const filterProvNum = filterProvId ? Number(filterProvId) : 0;
  const { data: filterDistData } = useGetDistrictsByProvince(filterProvNum, { page: 0, size: 200 }, { query: { enabled: filterProvNum > 0 } });
  const filterDistricts = (filterDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const filterDistNum = filterDistId ? Number(filterDistId) : 0;
  const { data: filterFacData } = useGetFacilitiesByDistrict(filterDistNum, { page: 0, size: 500 }, { query: { enabled: filterDistNum > 0 } });
  const filterFacilities = (filterFacData as PagedResponse)?.content as FacilityResponse[] ?? [];

  const filterFacNum = filterFacId ? Number(filterFacId) : 0;
  const allMaps = (allMapsData as PagedResponse)?.content as FacilityLaboratoryMapResponse[] ?? [];
  const filteredMaps = useMemo(() => allMaps.filter((m) => m.facilityId === filterFacNum), [allMaps, filterFacNum]);

  const isFacilityFiltered = filterFacNum > 0;
  const isLoading = isFacilityFiltered ? allMapsLoading : pageLoading;
  const maps = isFacilityFiltered ? filteredMaps : pagedMaps;
  const selectedFilterFacility = filterFacilities.find((f) => f.id === filterFacNum);

  const facProvNum = facProvId ? Number(facProvId) : 0;
  const { data: facDistData } = useGetDistrictsByProvince(facProvNum, { page: 0, size: 200 }, { query: { enabled: facProvNum > 0 } });
  const facDistricts = (facDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const facDistNum = facDistId ? Number(facDistId) : 0;
  const { data: facData } = useGetFacilitiesByDistrict(facDistNum, { page: 0, size: 500 }, { query: { enabled: facDistNum > 0 } });
  const facilities = (facData as PagedResponse)?.content as FacilityResponse[] ?? [];

  const labProvNum = labProvId ? Number(labProvId) : 0;
  const { data: labDistData } = useGetDistrictsByProvince(labProvNum, { page: 0, size: 200 }, { query: { enabled: labProvNum > 0 } });
  const labDistricts = (labDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const labDistNum = labDistId ? Number(labDistId) : 0;
  const labsInDistrict = useMemo(
    () => labDistNum > 0 ? allLabs.filter((l) => l.districtId === labDistNum && l.isActive) : [],
    [allLabs, labDistNum]
  );

  const labNum = laboratoryId ? Number(laboratoryId) : 0;
  const { data: labTestsData } = useGetTestsByLab(labNum, { page: 0, size: 200 }, { query: { enabled: labNum > 0 } });
  const labTestsForLab = useMemo(() => {
    const items = (labTestsData as PagedResponse)?.content as LaboratoryTestResponse[] ?? [];
    return items.filter((lt) => lt.isActive);
  }, [labTestsData]);

  const invalidate = () => qc.invalidateQueries({ queryKey: getFacilityLabMapsQueryKey() });

  const createMut = useCreateFacilityLabMap({
    mutation: {
      onSuccess: () => { toast.success("Facility mapping created"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to create mapping")),
    },
  });

  const deactivateMut = useDeactivateFacilityLabMap({
    mutation: {
      onSuccess: () => { toast.success("Mapping updated"); invalidate(); setDeactivating(null); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Action failed")),
    },
  });

  function closeSheet() {
    setSheetOpen(false);
    setFacProvId(""); setFacDistId(""); setFacilityId("");
    setLabProvId(""); setLabDistId(""); setLaboratoryId(""); setLaboratoryTestId("");
  }

  function handleCreate() {
    if (!facilityId || !laboratoryTestId) return;
    createMut.mutate({ data: { facilityId: Number(facilityId), laboratoryTestId } });
  }

  const canCreate = facilityId.length > 0 && laboratoryTestId.length > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Facility Mappings</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {isLoading ? "Loading…" : isFacilityFiltered ? `${filteredMaps.length} mapping${filteredMaps.length !== 1 ? "s" : ""} for ${selectedFilterFacility?.name ?? "this facility"}` : `${totalElements.toLocaleString()} facility-to-test mappings`}
          </p>
        </div>
        <button onClick={() => setSheetOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors">
          <Plus className="h-4 w-4" />
          Add Mapping
        </button>
      </div>

      <div className="px-6 py-4 border-b border-[#F3F4F6] bg-white">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Province</label>
            <select value={filterProvId} onChange={(e) => { setFilterProvId(e.target.value); setFilterDistId(""); setPage(0); }} className={selectCls}>
              <option value="">All provinces</option>
              {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="w-44">
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">District</label>
            <select value={filterDistId} onChange={(e) => { setFilterDistId(e.target.value); setFilterFacId(""); setPage(0); }} disabled={!filterProvId} className={filterProvId ? selectCls : selectDisabledCls}>
              <option value="">{filterProvId ? "All districts" : "Select province first"}</option>
              {filterDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="w-52">
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Facility</label>
            <select value={filterFacId} onChange={(e) => { setFilterFacId(e.target.value); setPage(0); }} disabled={!filterDistId} className={filterDistId ? selectCls : selectDisabledCls}>
              <option value="">{filterDistId ? "All facilities" : "Select district first"}</option>
              {filterFacilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.mflCode})</option>)}
            </select>
          </div>
          {isFacilityFiltered && (
            <div className="flex items-end pb-0.5">
              <button onClick={() => { setFilterProvId(""); setFilterDistId(""); setFilterFacId(""); }} className="text-xs text-[#F5A623] hover:text-[#e09820] font-medium transition-colors whitespace-nowrap">
                ✕ Clear filter
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["Facility", "Lab → Test Assignment", "Status", "Created", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 5 }).map((_, j) => (<td key={j} className="px-4 py-3"><div className="h-4 bg-[#E5E7EB] rounded animate-pulse" /></td>))}</tr>
              ))
            ) : maps.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-16 text-center">
                <MapPin className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                <p className="text-[#6B7280] font-medium">No mappings{isFacilityFiltered ? " for this facility" : " yet"}</p>
                <p className="text-[#9CA3AF] text-xs mt-1">{isFacilityFiltered ? "This facility has not been mapped to any lab-test assignment." : "Map a facility to a lab-test assignment to enable HIE routing."}</p>
              </td></tr>
            ) : (
              maps.map((m) => (
                <tr key={m.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 font-medium text-[#121212]">{facilityDisplayMap.get(m.facilityId!) ?? `Facility #${m.facilityId}`}</td>
                  <td className="px-4 py-3 text-[#374151]">{labTestLabel(m.laboratoryTestId)}</td>
                  <td className="px-4 py-3"><StatusBadge active={m.isActive} /></td>
                  <td className="px-4 py-3 text-[#6B7280] text-xs">{m.createdAt ? new Date(m.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <button onClick={() => setDeactivating(m)} title={m.isActive ? "Deactivate" : "Activate"} className={`p-1.5 rounded-md transition-colors ${m.isActive ? "text-[#9CA3AF] hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10" : "text-[#9CA3AF] hover:text-[#2DCCB0] hover:bg-[#2DCCB0]/10"}`}>
                        {m.isActive ? <PowerOff className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isFacilityFiltered && totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E5E7EB] bg-white text-sm">
          <span className="text-[#6B7280]">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/30" onClick={closeSheet} />
          <div className="relative ml-auto z-10 w-full max-w-sm bg-white shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#121212]">
              <div>
                <h2 className="text-sm font-semibold text-white">Add Facility Mapping</h2>
                <p className="text-xs text-white/40 mt-0.5">Route a facility to a lab-test assignment</p>
              </div>
              <button onClick={closeSheet} className="text-white/40 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <div>
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Facility</p>
                <div className="space-y-3">
                  <div>
                    <StepLabel n={1} label="Province" />
                    <select value={facProvId} onChange={(e) => { setFacProvId(e.target.value); setFacDistId(""); setFacilityId(""); }} className={selectCls}>
                      <option value="">Select province…</option>
                      {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <StepLabel n={2} label="District" />
                    <select value={facDistId} onChange={(e) => { setFacDistId(e.target.value); setFacilityId(""); }} disabled={!facProvId} className={facProvId ? selectCls : selectDisabledCls}>
                      <option value="">{facProvId ? "Select district…" : "Select a province first"}</option>
                      {facDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <StepLabel n={3} label={<>Facility <span className="text-[#EF4D3E]">*</span></>} />
                    <select value={facilityId} onChange={(e) => setFacilityId(e.target.value)} disabled={!facDistId} className={facDistId ? selectCls : selectDisabledCls}>
                      <option value="">{facDistId ? "Select facility…" : "Select a district first"}</option>
                      {facilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.mflCode})</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#F3F4F6]" />

              <div>
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Laboratory &amp; Test</p>
                <div className="space-y-3">
                  <div>
                    <StepLabel n={4} label="Province" />
                    <select value={labProvId} onChange={(e) => { setLabProvId(e.target.value); setLabDistId(""); setLaboratoryId(""); setLaboratoryTestId(""); }} className={selectCls}>
                      <option value="">Select province…</option>
                      {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <StepLabel n={5} label="District" />
                    <select value={labDistId} onChange={(e) => { setLabDistId(e.target.value); setLaboratoryId(""); setLaboratoryTestId(""); }} disabled={!labProvId} className={labProvId ? selectCls : selectDisabledCls}>
                      <option value="">{labProvId ? "Select district…" : "Select a province first"}</option>
                      {labDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <StepLabel n={6} label="Laboratory" />
                    <select value={laboratoryId} onChange={(e) => { setLaboratoryId(e.target.value); setLaboratoryTestId(""); }} disabled={!labDistId} className={labDistId ? selectCls : selectDisabledCls}>
                      <option value="">{labDistId ? (labsInDistrict.length === 0 ? "No labs in this district" : "Select laboratory…") : "Select a district first"}</option>
                      {labsInDistrict.map((l) => <option key={l.id} value={l.id}>{l.labName} ({l.labCode})</option>)}
                    </select>
                  </div>
                  <div>
                    <StepLabel n={7} label={<>Test Assignment <span className="text-[#EF4D3E]">*</span></>} />
                    <select value={laboratoryTestId} onChange={(e) => setLaboratoryTestId(e.target.value)} disabled={!laboratoryId} className={laboratoryId ? selectCls : selectDisabledCls}>
                      <option value="">{laboratoryId ? (labTestsForLab.length === 0 ? "No active tests for this lab" : "Select test…") : "Select a laboratory first"}</option>
                      {labTestsForLab.map((lt) => (
                        <option key={lt.id} value={lt.id}>{testDisplayMap.get(lt.testId!) ?? `Test #${lt.testId}`}</option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-[11px] text-[#9CA3AF]">Only active test assignments are shown.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={closeSheet} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={handleCreate} disabled={createMut.isPending || !canCreate} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Mapping
              </button>
            </div>
          </div>
        </div>
      )}

      {deactivating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeactivating(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
            <h3 className="text-base font-semibold text-[#121212] mb-2">{deactivating.isActive ? "Deactivate" : "Activate"} Mapping?</h3>
            <p className="text-sm text-[#374151] mb-1">{facilityDisplayMap.get(deactivating.facilityId!) ?? `Facility #${deactivating.facilityId}`}</p>
            <p className="text-sm text-[#6B7280] mb-5">{labTestLabel(deactivating.laboratoryTestId)}</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeactivating(null)} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={() => deactivateMut.mutate({ id: deactivating.id! })} disabled={deactivateMut.isPending} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-50 ${deactivating.isActive ? "bg-[#EF4D3E] hover:bg-[#d94336]" : "bg-[#2DCCB0] hover:bg-[#25b89e]"}`}>
                {deactivateMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
