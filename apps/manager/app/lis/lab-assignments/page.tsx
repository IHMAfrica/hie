"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, PowerOff, Power, GitMerge, Loader2, X, ChevronLeft, ChevronRight, Building2 } from "lucide-react";
import {
  useGetLaboratoryTests,
  useCreateLaboratoryTest,
  useDeactivateLaboratoryTest,
  useGetLaboratories,
  useGetTests,
  useGetProvinces,
  useGetDistrictsByProvince,
  useGetFacilitiesByDistrict,
  useGetLabMapsByFacility,
  getLaboratoryTestsQueryKey,
  type LaboratoryTestResponse,
  type LaboratoryResponse,
  type TestResponse,
  type FacilityResponse,
  type FacilityLaboratoryMapResponse,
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

export default function LabAssignmentsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deactivating, setDeactivating] = useState<LaboratoryTestResponse | null>(null);

  const [filterProvId, setFilterProvId] = useState("");
  const [filterDistId, setFilterDistId] = useState("");
  const [filterFacId, setFilterFacId] = useState("");

  const [formProvId, setFormProvId] = useState("");
  const [formDistId, setFormDistId] = useState("");
  const [laboratoryId, setLaboratoryId] = useState("");
  const [testId, setTestId] = useState("");

  const { data: allLabsData } = useGetLaboratories({ page: 0, size: 500 });
  const allLabs = (allLabsData as PagedResponse)?.content as LaboratoryResponse[] ?? [];

  const { data: allTestsData } = useGetTests({ page: 0, size: 500 });
  const allTests = (allTestsData as PagedResponse)?.content as TestResponse[] ?? [];

  const { data: allLabTestsData } = useGetLaboratoryTests({ page: 0, size: 500 });
  const allLabTests = (allLabTestsData as PagedResponse)?.content as LaboratoryTestResponse[] ?? [];

  const labMap = useMemo(() => new Map(allLabs.map((l) => [l.id, l.labName ?? l.labCode ?? String(l.id)])), [allLabs]);
  const testMap = useMemo(() => new Map(allTests.map((t) => [t.id, t.name ?? String(t.id)])), [allTests]);

  const { data: provincesData } = useGetProvinces({ page: 0, size: 100 });
  const provinces = (provincesData as PagedResponse)?.content as ProvinceResponse[] ?? [];

  const filterProvNum = filterProvId ? Number(filterProvId) : 0;
  const { data: filterDistData } = useGetDistrictsByProvince(filterProvNum, { page: 0, size: 200 }, { query: { enabled: filterProvNum > 0 } });
  const filterDistricts = (filterDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const filterDistNum = filterDistId ? Number(filterDistId) : 0;
  const { data: filterFacData } = useGetFacilitiesByDistrict(filterDistNum, { page: 0, size: 500 }, { query: { enabled: filterDistNum > 0 } });
  const filterFacilities = (filterFacData as PagedResponse)?.content as FacilityResponse[] ?? [];

  const filterFacNum = filterFacId ? Number(filterFacId) : 0;
  const { data: facMapsData, isLoading: facMapsLoading } = useGetLabMapsByFacility(filterFacNum, { page: 0, size: 200 }, { query: { enabled: filterFacNum > 0 } });
  const facilityMaps = (facMapsData as PagedResponse)?.content as FacilityLaboratoryMapResponse[] ?? [];

  const facilityLabTestIds = useMemo(() => new Set(facilityMaps.map((m) => m.laboratoryTestId)), [facilityMaps]);
  const facilityAssignments = useMemo(() => allLabTests.filter((lt) => facilityLabTestIds.has(lt.id)), [allLabTests, facilityLabTestIds]);

  const formProvNum = formProvId ? Number(formProvId) : 0;
  const { data: formDistData } = useGetDistrictsByProvince(formProvNum, { page: 0, size: 200 }, { query: { enabled: formProvNum > 0 } });
  const formDistricts = (formDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const formDistNum = formDistId ? Number(formDistId) : 0;
  const labsInDistrict = useMemo(
    () => formDistNum > 0 ? allLabs.filter((l) => l.districtId === formDistNum && l.isActive) : [],
    [allLabs, formDistNum]
  );

  const { data: pagedData, isLoading: allLoading } = useGetLaboratoryTests({ page, size: PAGE_SIZE });
  const allPagedAssignments = (pagedData as PagedResponse)?.content as LaboratoryTestResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  const isFacilityFiltered = filterFacNum > 0;
  const isLoading = isFacilityFiltered ? facMapsLoading : allLoading;
  const displayedAssignments = isFacilityFiltered ? facilityAssignments : allPagedAssignments;

  const invalidate = () => qc.invalidateQueries({ queryKey: getLaboratoryTestsQueryKey() });

  const createMut = useCreateLaboratoryTest({
    mutation: {
      onSuccess: () => { toast.success("Assignment created"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to create assignment")),
    },
  });

  const deactivateMut = useDeactivateLaboratoryTest({
    mutation: {
      onSuccess: () => { toast.success("Assignment updated"); invalidate(); setDeactivating(null); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Action failed")),
    },
  });

  function closeSheet() {
    setSheetOpen(false);
    setFormProvId(""); setFormDistId(""); setLaboratoryId(""); setTestId("");
  }

  function handleCreate() {
    if (!laboratoryId || !testId) return;
    createMut.mutate({ data: { laboratoryId: Number(laboratoryId), testId: Number(testId) } });
  }

  const canCreate = laboratoryId.length > 0 && testId.length > 0;
  const selectedFacility = filterFacilities.find((f) => String(f.id) === filterFacId);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Lab Assignments</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {isFacilityFiltered
              ? isLoading ? "Loading…" : `${facilityAssignments.length} test${facilityAssignments.length !== 1 ? "s" : ""} available at ${selectedFacility?.name ?? "this facility"}`
              : isLoading ? "Loading…" : `${totalElements.toLocaleString()} test assignments`}
          </p>
        </div>
        <button onClick={() => setSheetOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors">
          <Plus className="h-4 w-4" />
          Assign Test
        </button>
      </div>

      <div className="px-6 py-4 border-b border-[#F3F4F6] bg-white">
        <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Filter by facility</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Province</label>
            <select value={filterProvId} onChange={(e) => { setFilterProvId(e.target.value); setFilterDistId(""); setFilterFacId(""); setPage(0); }} className={selectCls}>
              <option value="">All provinces</option>
              {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">District</label>
            <select value={filterDistId} onChange={(e) => { setFilterDistId(e.target.value); setFilterFacId(""); setPage(0); }} disabled={!filterProvId} className={filterProvId ? selectCls : selectDisabledCls}>
              <option value="">{filterProvId ? "All districts" : "Select province first"}</option>
              {filterDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Facility</label>
            <select value={filterFacId} onChange={(e) => { setFilterFacId(e.target.value); setPage(0); }} disabled={!filterDistId} className={filterDistId ? selectCls : selectDisabledCls}>
              <option value="">{filterDistId ? "All facilities" : "Select district first"}</option>
              {filterFacilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.mflCode})</option>)}
            </select>
          </div>
        </div>
        {isFacilityFiltered && (
          <button onClick={() => { setFilterProvId(""); setFilterDistId(""); setFilterFacId(""); }} className="mt-2 text-xs text-[#F5A623] hover:text-[#e09820] font-medium transition-colors">
            ✕ Clear filter
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["Laboratory", "Test", "Status", "Created", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 5 }).map((_, j) => (<td key={j} className="px-4 py-3"><div className="h-4 bg-[#E5E7EB] rounded animate-pulse" /></td>))}</tr>
              ))
            ) : displayedAssignments.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-16 text-center">
                {isFacilityFiltered ? (
                  <>
                    <Building2 className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                    <p className="text-[#6B7280] font-medium">No tests available at this facility</p>
                    <p className="text-[#9CA3AF] text-xs mt-1">Add a facility mapping to link tests to this facility.</p>
                  </>
                ) : (
                  <>
                    <GitMerge className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                    <p className="text-[#6B7280] font-medium">No assignments yet</p>
                    <p className="text-[#9CA3AF] text-xs mt-1">Assign a test to a laboratory to get started.</p>
                  </>
                )}
              </td></tr>
            ) : (
              displayedAssignments.map((a) => (
                <tr key={a.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 font-medium text-[#121212]">{labMap.get(a.laboratoryId!) ?? `Lab #${a.laboratoryId}`}</td>
                  <td className="px-4 py-3 text-[#374151]">{testMap.get(a.testId!) ?? `Test #${a.testId}`}</td>
                  <td className="px-4 py-3"><StatusBadge active={a.isActive} /></td>
                  <td className="px-4 py-3 text-[#6B7280] text-xs">{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end">
                      <button onClick={() => setDeactivating(a)} title={a.isActive ? "Deactivate" : "Activate"} className={`p-1.5 rounded-md transition-colors ${a.isActive ? "text-[#9CA3AF] hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10" : "text-[#9CA3AF] hover:text-[#2DCCB0] hover:bg-[#2DCCB0]/10"}`}>
                        {a.isActive ? <PowerOff className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />}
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
                <h2 className="text-sm font-semibold text-white">Assign Test to Laboratory</h2>
                <p className="text-xs text-white/40 mt-0.5">Link a diagnostic test to a laboratory</p>
              </div>
              <button onClick={closeSheet} className="text-white/40 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Laboratory</p>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Province</label>
                    <select value={formProvId} onChange={(e) => { setFormProvId(e.target.value); setFormDistId(""); setLaboratoryId(""); }} className={selectCls}>
                      <option value="">Select province…</option>
                      {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">District</label>
                    <select value={formDistId} onChange={(e) => { setFormDistId(e.target.value); setLaboratoryId(""); }} disabled={!formProvId} className={formProvId ? selectCls : selectDisabledCls}>
                      <option value="">{formProvId ? "Select district…" : "Select a province first"}</option>
                      {formDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Laboratory <span className="text-[#EF4D3E]">*</span></label>
                    <select value={laboratoryId} onChange={(e) => { setLaboratoryId(e.target.value); setTestId(""); }} disabled={!formDistId} className={formDistId ? selectCls : selectDisabledCls}>
                      <option value="">{formDistId ? (labsInDistrict.length === 0 ? "No labs in this district" : "Select laboratory…") : "Select a district first"}</option>
                      {labsInDistrict.map((l) => <option key={l.id} value={l.id}>{l.labName} ({l.labCode})</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#F3F4F6]" />

              <div>
                <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Test</p>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Test <span className="text-[#EF4D3E]">*</span></label>
                  <select value={testId} onChange={(e) => setTestId(e.target.value)} disabled={!laboratoryId} className={laboratoryId ? selectCls : selectDisabledCls}>
                    <option value="">{laboratoryId ? "Select test…" : "Select a laboratory first"}</option>
                    {allTests.filter((t) => t.isActive).map((t) => (
                      <option key={t.id} value={t.id}>{t.name}{t.abbreviation ? ` (${t.abbreviation})` : ""}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={closeSheet} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={handleCreate} disabled={createMut.isPending || !canCreate} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {deactivating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeactivating(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
            <h3 className="text-base font-semibold text-[#121212] mb-2">{deactivating.isActive ? "Deactivate" : "Activate"} Assignment?</h3>
            <p className="text-sm text-[#374151] mb-5">{labMap.get(deactivating.laboratoryId!) ?? `Lab #${deactivating.laboratoryId}`} ↔ {testMap.get(deactivating.testId!) ?? `Test #${deactivating.testId}`}</p>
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
