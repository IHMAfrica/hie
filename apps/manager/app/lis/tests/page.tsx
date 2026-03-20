"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, PowerOff, Power, Search, TestTube2, Loader2, X, ChevronLeft, ChevronRight, Check } from "lucide-react";
import {
  useGetTests,
  useCreateTest,
  useUpdateTest,
  useDeactivateTest,
  getTestsQueryKey,
  type TestResponse,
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

interface TestForm {
  name: string;
  loincCode: string;
  abbreviation: string;
  shortTitle: string;
  isCompositeTest: boolean;
}
const emptyForm = (): TestForm => ({ name: "", loincCode: "", abbreviation: "", shortTitle: "", isCompositeTest: false });

export default function TestsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<TestResponse | null>(null);
  const [form, setForm] = useState<TestForm>(emptyForm());
  const [deactivating, setDeactivating] = useState<TestResponse | null>(null);

  const { data: pagedData, isLoading: pageLoading } = useGetTests({ page, size: PAGE_SIZE });
  const pagedTests = (pagedData as PagedResponse)?.content as TestResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  const isSearching = search.trim().length > 0;
  const { data: allTestsData, isLoading: allLoading } = useGetTests(
    { page: 0, size: 500 },
    { query: { enabled: isSearching } }
  );
  const allTests = (allTestsData as PagedResponse)?.content as TestResponse[] ?? [];

  const isLoading = isSearching ? allLoading : pageLoading;

  const filtered = useMemo(() => {
    const source = isSearching ? allTests : pagedTests;
    if (!isSearching) return source;
    const q = search.trim().toLowerCase();
    return source.filter(
      (t) =>
        t.name?.toLowerCase().includes(q) ||
        t.loincCode?.toLowerCase().includes(q) ||
        t.abbreviation?.toLowerCase().includes(q)
    );
  }, [isSearching, allTests, pagedTests, search]);

  const invalidate = () => qc.invalidateQueries({ queryKey: getTestsQueryKey() });

  const createMut = useCreateTest({
    mutation: {
      onSuccess: () => { toast.success("Test created"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to create test")),
    },
  });

  const updateMut = useUpdateTest({
    mutation: {
      onSuccess: () => { toast.success("Test updated"); invalidate(); closeSheet(); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Failed to update test")),
    },
  });

  const deactivateMut = useDeactivateTest({
    mutation: {
      onSuccess: () => { toast.success("Test updated"); invalidate(); setDeactivating(null); },
      onError: (e: unknown) => toast.error(getErrMsg(e, "Action failed")),
    },
  });

  function openCreate() { setEditing(null); setForm(emptyForm()); setSheetOpen(true); }
  function openEdit(t: TestResponse) {
    setEditing(t);
    setForm({ name: t.name ?? "", loincCode: t.loincCode ?? "", abbreviation: t.abbreviation ?? "", shortTitle: t.shortTitle ?? "", isCompositeTest: t.isCompositeTest ?? false });
    setSheetOpen(true);
  }
  function closeSheet() { setSheetOpen(false); setEditing(null); setForm(emptyForm()); }

  function handleSave() {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      loincCode: form.loincCode.trim() || undefined,
      abbreviation: form.abbreviation.trim() || undefined,
      shortTitle: form.shortTitle.trim() || undefined,
      isCompositeTest: form.isCompositeTest,
    };
    if (editing) {
      updateMut.mutate({ id: editing.id!, data: payload });
    } else {
      createMut.mutate({ data: payload });
    }
  }

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Test Catalogue</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">{isLoading ? "Loading…" : isSearching ? `${filtered.length} test${filtered.length !== 1 ? "s" : ""} found` : `${totalElements.toLocaleString()} tests defined`}</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] transition-colors">
          <Plus className="h-4 w-4" />Add Test
        </button>
      </div>

      <div className="px-6 py-3 border-b border-[#F3F4F6] bg-white">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, LOINC or abbreviation…" className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] text-sm placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:bg-white transition-colors" />
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["Name", "LOINC Code", "Abbreviation", "Composite", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (<td key={j} className="px-4 py-3"><div className="h-4 bg-[#E5E7EB] rounded animate-pulse" /></td>))}</tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-16 text-center">
                <TestTube2 className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                <p className="text-[#6B7280] font-medium">No tests found</p>
              </td></tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 font-medium text-[#121212]">{t.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#374151]">{t.loincCode ?? "—"}</td>
                  <td className="px-4 py-3 text-[#374151]">{t.abbreviation ?? "—"}</td>
                  <td className="px-4 py-3">
                    {t.isCompositeTest ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#F5A623] bg-[#F5A623]/10 rounded-full px-2 py-0.5 ring-1 ring-[#F5A623]/20">
                        <Check className="h-3 w-3" />Composite
                      </span>
                    ) : <span className="text-[#9CA3AF] text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3"><StatusBadge active={t.isActive} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(t)} className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#F5A623] hover:bg-[#F5A623]/10 transition-colors"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => setDeactivating(t)} className={`p-1.5 rounded-md transition-colors ${t.isActive ? "text-[#9CA3AF] hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10" : "text-[#9CA3AF] hover:text-[#2DCCB0] hover:bg-[#2DCCB0]/10"}`}>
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
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/30" onClick={closeSheet} />
          <div className="relative ml-auto z-10 w-full max-w-md bg-white shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#121212]">
              <div>
                <h2 className="text-sm font-semibold text-white">{editing ? "Edit Test" : "Add Test"}</h2>
                <p className="text-xs text-white/40 mt-0.5">{editing ? `Editing ${editing.name}` : "Add to the test catalogue"}</p>
              </div>
              <button onClick={closeSheet} className="text-white/40 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Test Name <span className="text-[#EF4D3E]">*</span></label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Complete Blood Count" maxLength={256} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">LOINC Code</label>
                <input value={form.loincCode} onChange={(e) => setForm((f) => ({ ...f, loincCode: e.target.value }))} placeholder="e.g. 58410-2" maxLength={20} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Abbreviation</label>
                  <input value={form.abbreviation} onChange={(e) => setForm((f) => ({ ...f, abbreviation: e.target.value }))} placeholder="e.g. CBC" maxLength={50} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Short Title</label>
                  <input value={form.shortTitle} onChange={(e) => setForm((f) => ({ ...f, shortTitle: e.target.value }))} placeholder="e.g. Full Blood Count" maxLength={50} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => setForm((f) => ({ ...f, isCompositeTest: !f.isCompositeTest }))}
                    className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${form.isCompositeTest ? "bg-[#F5A623] border-[#F5A623]" : "border-[#D1D5DB] bg-white"}`}
                  >
                    {form.isCompositeTest && <Check className="h-3 w-3 text-[#121212]" />}
                  </div>
                  <span className="text-sm text-[#374151]">Composite test (panel of multiple tests)</span>
                </label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={closeSheet} className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
              <button onClick={handleSave} disabled={isSaving || !form.name.trim()} className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? "Save Changes" : "Create Test"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deactivating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeactivating(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
            <h3 className="text-base font-semibold text-[#121212] mb-2">{deactivating.isActive ? "Deactivate" : "Activate"} Test?</h3>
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
