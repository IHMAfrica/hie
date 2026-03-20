import type { Metadata } from "next";
import { SandboxShell } from "@/components/sandbox/sandbox-shell";

export const metadata: Metadata = {
  title: "Sandbox — Smartcare HIE API Docs",
};

export default function SandboxPage() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Page header */}
      <div className="px-6 py-5 border-b border-[#E5E7EB] shrink-0 bg-white">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] mb-1">
          Sandbox
        </p>
        <h1 className="text-xl font-bold tracking-tight text-[#121212]">
          Interactive API Explorer
        </h1>
      </div>

      {/* Shell fills remaining height */}
      <div className="flex-1 min-h-0">
        <SandboxShell />
      </div>
    </div>
  );
}
