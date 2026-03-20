"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, PowerOff, Power, Search, Building2, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetLaboratories,
  useCreateLaboratory,
  useUpdateLaboratory,
  useDeactivateLaboratory,
  useGetLabTypes,
  useGetProvinces,
  useGetDistricts,
  useGetDistrictsByProvince,
  getLaboratoriesQueryKey,
  type LaboratoryResponse,
  type LabTypeResponse,
  type ProvinceResponse,
  type DistrictResponse,
  type PagedResponse,
} from "@/lib/lis-api";
import { StatusBadge } from "@/components/status-badge";

const PAGE_SIZE = 20;

interface LabForm {
  labCode: string;
  labName: string;
  provinceId: string;
  districtId: string;
  labTypeId: string;
  comment: string;
}
const emptyForm = (): LabForm => ({ labCode: "", labName: "", provinceId: "", districtId: "", labTypeId: "", comment: "" });

const inputCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";

const selectCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">
        {label}
        {required && <span className="text-[#EF4D3E] ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function getErrMsg(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "response" in e) {
    const r = (e as { response?: { data?: { message?: string } } }).response;
    if (r?.data?.message) return r.data.message;
  }
  return fallback;
}

export default function LaboratoriesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<LaboratoryResponse | null>(null);
  const [form, setForm] = useState<LabForm>(emptyForm());
  const [deactivating, setDeactivating] = useState<LaboratoryResponse | null>(null);

  const [filterProvId, setFilterProvId] = useState("");
  const [filterDistId, setFilterDistId] = useState("");

  const { data: pagedData, isLoading: pageLoading } = useGetLaboratories({ page, size: PAGE_SIZE });
  const pagedLabs = (pagedData as PagedResponse)?.content as LaboratoryResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  const { data: allLabsData, isLoading: allLabsLoading } = useGetLaboratories({ page: 0, size: 500 });
  const allLabs = (allLabsData as PagedResponse)?.content as LaboratoryResponse[] ?? [];

  const { data: labTypesData } = useGetLabTypes({ page: 0, size: 200 });
  const labTypes = (labTypesData as PagedResponse)?.content as LabTypeResponse[] ?? [];

  const { data: provincesData } = useGetProvinces({ page: 0, size: 100 });
  const provinces = (provincesData as PagedResponse)?.content as ProvinceResponse[] ?? [];

  const selectedProvinceId = form.provinceId ? Number(form.provinceId) : 0;
  const { data: districtsData } = useGetDistrictsByProvince(
    selectedProvinceId,
    { page: 0, size: 200 },
    { query: { enabled: selectedProvinceId > 0 } }
  );
  const districts = (districtsData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const filterProvNum = filterProvId ? Number(filterProvId) : 0;
  const { data: filterDistData } = useGetDistrictsByProvince(
    filterProvNum,
    { page: 0, size: 200 },
    { query: { enabled: filterProvNum > 0 } }
  );
  const filterDistricts = (filterDistData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const { data: allDistrictsData } = useGetDistricts({ page: 0, size: 500 });
  const allDistricts = (allDistrictsData as PagedResponse)?.content as DistrictResponse[] ?? [];

  const labTypeMap = useMemo(() => new Map(labTypes.map((t) => [t.id, t.name])), [labTypes]);
  const districtMap = useMemo(() => new Map(allDistricts.map((d) => [d.id, d.name])), [allDistricts]);

  const isDistrictFiltered = filterDistId.length > 0;
  const isSearching = search.trim().length > 0;
  const isLoading = (isDistrictFiltered || isSearching) ? allLabsLoading : pageLoading;

  const filtered = useMemo(() => {
    const districtNum = isDistrictFiltered ? Number(filterDistId) : null;
    const q = search.trim().toLowerCase();
    let source = (isDistrictFiltered || isSearching) ? allLabs : pagedLabs;
    if (districtNum) source = source.filter((l) => l.districtId === districtNum);
    if (q) source = source.filter((l) => l.labName?.toLowerCase().includes(q) || l.labCode?.toLowerCase().includes(q));
    return source;
  }, [allLabs, pagedLabs, isDistrictFiltered, isSearching, filterDistId, search]);

  const invalidate = () => qc.invalidateQueries({ queryKey: getLaboratoriesQueryKey() });

  const createMut = useCreateLaboratory({
    mutation: {
      onSuccess: () => { toast.success("Laboratory created"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to create laboratory")),
    },
  });

  const updateMut = useUpdateLaboratory({
    mutation: {
      onSuccess: () => { toast.success("Laboratory updated"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to update laboratory")),
    },
  });

  const deactivateMut = useDeactivateLaboratory({
    mutation: {
      onSuccess: () => { toast.success("Laboratory deactivated"); invalidate(); setDeactivating(null); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to deactivate laboratory")),
    },
  });

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setSheetOpen(true);
  }

  function openEdit(lab: LaboratoryResponse) {
    setEditing(lab);
    const district = allDistricts.find((d) => d.id === lab.districtId);
    setForm({
      labCode: lab.labCode ?? "",
      labName: lab.labName ?? "",
      provinceId: district?.provinceId ? String(district.provinceId) : "",
      districtId: String(lab.districtId ?? ""),
      labTypeId: String(lab.labTypeId ?? ""),
      comment: lab.comment ?? "",
    });
    setSheetOpen(true);
  }

  function closeSheet() {
    setSheetOpen(false);
    setEditing(null);
    setForm(emptyForm());
  }

  function handleSave() {
    if (!form.labName.trim() || !form.districtId) return;
    if (editing) {
      updateMut.mutate({
        id: editing.id!,
        data: {
          labName: form.labName.trim(),
          districtId: Number(form.districtId),
          labTypeId: form.labTypeId ? Number(form.labTypeId) : undefined,
          comment: form.comment.trim() || undefined,
        },
      });
    } else {
      createMut.mutate({
        data: {
          labCode: form.labCode.trim(),
          labName: form.labName.trim(),
          districtId: Number(form.districtId),
          labTypeId: form.labTypeId ? Number(form.labTypeId) : undefined,
          comment: form.comment.trim() || undefined,
        },
      });
    }
  }

  const isSaving = createMut.isPending || updateMut.isPending;
  const canSave = form.labName.trim().length > 0 && form.provinceId.length > 0 && form.districtId.length > 0 && (!editing ? form.labCode.trim().length > 0 : true);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Laboratories</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {isLoading ? "Loading…" : (isDistrictFiltered || isSearching) ? `${filtered.length} lab${filtered.length !== 1 ? "s" : ""} found` : `${totalElements.toLocaleString()} registered`}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Laboratory
        </button>
      </div>

      <div className="px-6 py-4 border-b border-[#F3F4F6] bg-white">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex gap-3 flex-1 min-w-0">
            <div className="w-44">
              <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Province</label>
              <select value={filterProvId} onChange={(e) => { setFilterProvId(e.target.value); setFilterDistId(""); setPage(0); }} className={selectCls}>
                <option value="">All provinces</option>
                {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="w-44">
              <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">District</label>
              <select value={filterDistId} onChange={(e) => { setFilterDistId(e.target.value); setPage(0); }} disabled={!filterProvId} className={filterProvId ? selectCls : selectCls + " opacity-50 cursor-not-allowed"}>
                <option value="">{filterProvId ? "All districts" : "Select province first"}</option>
                {filterDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            {isDistrictFiltered && (
              <div className="flex items-end pb-0.5">
                <button onClick={() => { setFilterProvId(""); setFilterDistId(""); }} className="text-xs text-[#F5A623] hover:text-[#e09820] font-medium transition-colors whitespace-nowrap">
                  ✕ Clear filter
                </button>
              </div>
            )}
          </div>
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <label className="block text-[11px] font-semibold text-[#6B7280] mb-1">Search</label>
            <Search className="absolute left-3 bottom-2.5 h-4 w-4 text-[#9CA3AF]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or code…" className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:bg-white transition-colors" />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["Code", "Name", "District", "Lab Type", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-[#E5E7EB] rounded animate-pulse" style={{ width: `${60 + (j * 13) % 40}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center">
                  <Building2 className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                  <p className="text-[#6B7280] font-medium">No laboratories found</p>
                  <p className="text-[#9CA3AF] text-xs mt-1">
                    {isSearching ? "Try a different search term." : isDistrictFiltered ? "No laboratories registered in this district." : "Add your first laboratory to get started."}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((lab) => (
                <tr key={lab.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-[#374151] font-semibold">{lab.labCode ?? "—"}</td>
                  <td className="px-4 py-3 font-medium text-[#121212]">{lab.labName}</td>
                  <td className="px-4 py-3 text-[#374151]">{districtMap.get(lab.districtId!) ?? `ID ${lab.districtId}`}</td>
                  <td className="px-4 py-3 text-[#374151]">{labTypeMap.get(lab.labTypeId!) ?? "—"}</td>
                  <td className="px-4 py-3"><StatusBadge active={lab.isActive} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(lab)} title="Edit" className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F5A623] hover:bg-[#F5A623]/10 transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setDeactivating(lab)} title={lab.isActive ? "Deactivate" : "Activate"} className={`p-1.5 rounded-md transition-colors ${lab.isActive ? "text-[#9CA3AF] hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10" : "text-[#9CA3AF] hover:text-[#2DCCB0] hover:bg-[#2DCCB0]/10"}`}>
                        {lab.isActive ? <PowerOff className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isDistrictFiltered && !isSearching && totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E5E7EB] bg-white text-sm">
          <span className="text-[#6B7280]">Page {page + 1} of {totalPages}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/30" onClick={closeSheet} />
          <div className="relative ml-auto z-10 w-full max-w-md bg-white shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#121212]">
              <div>
                <h2 className="text-sm font-semibold text-white">{editing ? "Edit Laboratory" : "Add Laboratory"}</h2>
                <p className="text-xs text-white/40 mt-0.5">{editing ? `Editing ${editing.labName}` : "Create a new laboratory"}</p>
              </div>
              <button onClick={closeSheet} className="text-white/40 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {!editing && (
                <FormField label="Lab Code" required>
                  <input value={form.labCode} onChange={(e) => setForm((f) => ({ ...f, labCode: e.target.value }))} placeholder="e.g. LAB01" maxLength={5} className={inputCls} />
                  <p className="text-[11px] text-[#9CA3AF] mt-1">Short unique code, max 5 characters</p>
                </FormField>
              )}
              <FormField label="Lab Name" required>
                <input value={form.labName} onChange={(e) => setForm((f) => ({ ...f, labName: e.target.value }))} placeholder="e.g. Central Laboratory" className={inputCls} />
              </FormField>
              <FormField label="Province" required>
                <select value={form.provinceId} onChange={(e) => setForm((f) => ({ ...f, provinceId: e.target.value, districtId: "" }))} className={selectCls}>
                  <option value="">Select province…</option>
                  {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </FormField>
              <FormField label="District" required>
                <select value={form.districtId} onChange={(e) => setForm((f) => ({ ...f, districtId: e.target.value }))} disabled={!form.provinceId} className={selectCls + (!form.provinceId ? " opacity-50 cursor-not-allowed" : "")}>
                  <option value="">{form.provinceId ? "Select district…" : "Select a province first"}</option>
                  {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </FormField>
              <FormField label="Lab Type">
                <select value={form.labTypeId} onChange={(e) => setForm((f) => ({ ...f, labTypeId: e.target.value }))} className={selectCls}>
                  <option value="">— No type —</option>
                  {labTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </FormField>
              <FormField label="Comment">
                <input value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} placeholder="Optional notes" maxLength={50} className={inputCls} />
              </FormField>
            </div>

            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={closeSheet} className="text-sm font-medium text-[#6B7280] hover:text-[#121212] transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={isSaving || !canSave} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Save Changes" : "Create Laboratory"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deactivating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeactivating(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
            <h3 className="text-base font-semibold text-[#121212] mb-2">{deactivating.isActive ? "Deactivate" : "Activate"} Laboratory?</h3>
            <p className="text-sm text-[#374151] mb-5">{deactivating.isActive ? `"${deactivating.labName}" will be deactivated. It can be reactivated later.` : `"${deactivating.labName}" will be reactivated.`}</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeactivating(null)} className="text-sm font-medium text-[#6B7280] hover:text-[#121212] transition-colors">Cancel</button>
              <button onClick={() => deactivateMut.mutate({ id: deactivating.id! })} disabled={deactivateMut.isPending} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white transition-colors disabled:opacity-50 ${deactivating.isActive ? "bg-[#EF4D3E] hover:bg-[#d94336]" : "bg-[#2DCCB0] hover:bg-[#25b89e]"}`}>
                {deactivateMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {deactivating.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
