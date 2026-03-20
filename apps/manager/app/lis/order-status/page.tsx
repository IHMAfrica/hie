"use client";

import { useState } from "react";
import { ClipboardList, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetOrderStatuses,
  type OrderStatusResponse,
  type PagedResponse,
} from "@/lib/lis-api";

const PAGE_SIZE = 20;

export default function OrderStatusPage() {
  const [page, setPage] = useState(0);

  const { data: pagedData, isLoading } = useGetOrderStatuses({ page, size: PAGE_SIZE });
  const statuses = (pagedData as PagedResponse)?.content as OrderStatusResponse[] ?? [];
  const totalPages = (pagedData as PagedResponse)?.totalPages ?? 0;
  const totalElements = (pagedData as PagedResponse)?.totalElements ?? 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 px-6 py-5 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-lg font-bold text-[#121212]">Order Status</h1>
          <p className="text-sm text-[#6B7280] mt-0.5">
            {isLoading ? "Loading…" : `${totalElements.toLocaleString()} orders tracked`}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F7]">
              {["Order ID", "Date", "Time", "Facility (MFL)", "Lab Code"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6] bg-white">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i}>{Array.from({ length: 5 }).map((_, j) => (<td key={j} className="px-4 py-3"><div className="h-4 bg-[#E5E7EB] rounded animate-pulse" /></td>))}</tr>
              ))
            ) : statuses.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-16 text-center">
                <ClipboardList className="h-8 w-8 text-[#D1D5DB] mx-auto mb-2" />
                <p className="text-[#6B7280] font-medium">No order statuses yet</p>
              </td></tr>
            ) : (
              statuses.map((s) => (
                <tr key={s.id} className="hover:bg-[#F7F7F7] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-[#374151] font-semibold">{s.orderId}</td>
                  <td className="px-4 py-3 text-[#374151]">{s.orderDate ?? "—"}</td>
                  <td className="px-4 py-3 text-[#374151]">{s.orderTime ?? "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#374151]">{s.mflCode ?? "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#374151]">{s.labCode ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E5E7EB] bg-white text-sm">
          <span className="text-[#6B7280]">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
