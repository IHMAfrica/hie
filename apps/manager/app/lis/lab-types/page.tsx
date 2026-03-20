"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, PowerOff, Power, Search, Tag, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetLabTypes,
  useCreateLabType,
  useUpdateLabType,
  useDeactivateLabType,
  getLabTypesQueryKey,
  type LabTypeResponse,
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

const inputCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";

export default function LabTypesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<LabTypeResponse | null>(null);
  const [name, setName] = useState("");
  const [deactivating, setDeactivating] = useState<LabTypeResponse | null>(null);

  const { data: pagedData, isLoading: pageLoading } = useGetLabTypes({ page, size: PAGE_SIZE });
  const pagedLabTypes = (pagedData as PagedResponse)?.content as LabTypeResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  const isSearching = search.trim().length > 0;
  const { data: allLabTypesData, isLoading: allLoading } = useGetLabTypes(
    { page: 0, size: 500 },
    { query: { enabled: isSearching } }
  );
  const allLabTypes = (allLabTypesData as PagedResponse)?.content as LabTypeResponse[] ?? [];

  const isLoading = isSearching ? allLoading : pageLoading;

  const filtered = useMemo(() => {
    const source = isSearching ? allLabTypes : pagedLabTypes;
    if (!isSearching) return source;
    const q = search.trim().toLowerCase();
    return source.filter((t) => t.name?.toLowerCase().includes(q));
  }, [isSearching, allLabTypes, pagedLabTypes, search]);

  const invalidate = () => qc.invalidateQueries({ queryKey: getLabTypesQueryKey() });

  const createMut = useCreateLabType({
    mutation: {
      onSuccess: () => { toast.success("Lab type created"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to create lab type")),
    },
  });

  const updateMut = useUpdateLabType({
    mutation: {
      onSuccess: () => { toast.success("Lab type updated"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to update lab type")),
    },
  });

  const deactivateMut = useDeactivateLabType({
    mutation: {
      onSuccess: () => { toast.success("Lab type updated"); invalidate(); setDeactivating(null); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Action failed")),
    },
  });

  function openCreate() { setEditing(null); setName(""); setSheetOpen(true); }
  function openEdit(t: LabTypeResponse) { setEditing(t); setName(t.name ?? ""); setSheetOpen(true); }
  function closeSheet() { setSheetOpen(false); setEditing(null); setName(""); }

  function handleSave() {
    if (!name.trim()) return;
    if (editing) {
      updateMut.mutate({ id: editing.id!, data: { name: name.trim() } });
    } else {
      createMut.mutate({ data: { name: name.trim() } });
    }
  }

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Lab Types</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {isLoading ? "Loading…" : isSearching ? `${filtered.length} type${filtered.length !== 1 ? "s" : ""} found` : `${totalElements.toLocaleString()} types defined`}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Lab Type
        </button>
      </div>

      <div className="px-6 py-3 border-b border-[#F3F4F6] bg-white">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lab types…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["ID", "Name", "Status", "Created", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 5 }).map((_, j) => (
                  <td key={j} className="px-4 py-3"><div className="h-4 bg-[#E5E7EB] rounded animate-pulse" /></td>
                ))}</tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center">
                  <Tag className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                  <p className="text-[#6B7280] font-medium">No lab types found</p>
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 text-[#9CA3AF] text-xs font-mono">{t.id}</td>
                  <td className="px-4 py-3 font-medium text-[#121212]">{t.name}</td>
                  <td className="px-4 py-3"><StatusBadge active={t.isActive} /></td>
                  <td className="px-4 py-3 text-[#6B7280] text-xs">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(t)} title="Edit" className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F5A623] hover:bg-[#F5A623]/10 transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setDeactivating(t)} title={t.isActive ? "Deactivate" : "Activate"} className={`p-1.5 rounded-md transition-colors ${t.isActive ? "text-[#9CA3AF] hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10" : "text-[#9CA3AF] hover:text-[#2DCCB0] hover:bg-[#2DCCB0]/10"}`}>
                        {t.isActive ? <PowerOff className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isSearching && totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E5E7EB] bg-white text-sm">
          <span className="text-[#6B7280]">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/30" onClick={closeSheet} />
          <div className="relative ml-auto z-10 w-full max-w-sm bg-white shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#121212]">
              <h2 className="text-sm font-semibold text-white">{editing ? "Edit Lab Type" : "Add Lab Type"}</h2>
              <button onClick={closeSheet} className="text-white/40 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 px-5 py-5">
              <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Name <span className="text-[#EF4D3E]">*</span></label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Reference Laboratory" maxLength={50} className={inputCls} />
            </div>
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={closeSheet} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={handleSave} disabled={isSaving || !name.trim()} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      {deactivating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeactivating(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
            <h3 className="text-base font-semibold text-[#121212] mb-2">{deactivating.isActive ? "Deactivate" : "Activate"} Lab Type?</h3>
            <p className="text-sm text-[#374151] mb-5">"{deactivating.name}" will be {deactivating.isActive ? "deactivated" : "reactivated"}.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeactivating(null)} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={() => deactivateMut.mutate({ id: deactivating.id! })} disabled={deactivateMut.isPending} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-50 ${deactivating.isActive ? "bg-[#EF4D3E] hover:bg-[#d94336]" : "bg-[#2DCCB0] hover:bg-[#25b89e]"}`}>
                {deactivateMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
