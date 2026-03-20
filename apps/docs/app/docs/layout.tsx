import Link from "next/link";
import Image from "next/image";
import { DocsNav } from "@/components/docs-nav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* ── Sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 bg-[#121212] border-r border-white/10">
        {/* Wordmark */}
        <div className="flex items-center gap-2.5 h-16 px-5 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/image.png"
              alt="Zambia Coat of Arms"
              width={26}
              height={26}
              className="h-[26px] w-[26px] object-contain"
            />
            <span className="text-sm font-bold text-white tracking-tight">Smartcare HIE</span>
          </Link>
          <span className="ml-auto text-[10px] font-mono font-semibold text-[#F5A623] border border-[#F5A623]/30 bg-[#F5A623]/10 px-1.5 py-0.5 rounded">
            docs
          </span>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-3">
          <DocsNav />
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10">
          <Link
            href="/"
            className="text-xs text-white/40 hover:text-white/70 transition-colors"
          >
            ← Back to overview
          </Link>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 h-14 px-4 border-b border-[#E5E7EB] bg-[#121212] sticky top-0 z-10">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/image.png"
              alt="Zambia Coat of Arms"
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
            />
            <span className="text-sm font-bold text-white">Smartcare HIE</span>
          </Link>
          <span className="text-xs font-mono font-semibold text-[#F5A623]">API Docs</span>
        </header>

        <main className="flex-1 min-w-0 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
