"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  Building2,
  Tag,
  TestTube2,
  GitMerge,
  MapPin,
  ClipboardList,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  KeyRound,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useManagerLogout, useManagerChangePassword } from "@/lib/auth-api";
import { getSession, clearSession } from "@/lib/session";
import { toast } from "sonner";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  service: string;
  badge: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    service: "Laboratory Information",
    badge: "LIS",
    items: [
      { label: "Overview",          href: "/lis",                  icon: LayoutDashboard },
      { label: "Lab Types",         href: "/lis/lab-types",         icon: Tag },
      { label: "Laboratories",      href: "/lis/laboratories",      icon: Building2 },
      { label: "Lab Tests",         href: "/lis/tests",             icon: TestTube2 },
      { label: "Lab Assignments",   href: "/lis/lab-assignments",   icon: GitMerge },
      { label: "Facility Mappings", href: "/lis/facility-maps",     icon: MapPin },
      { label: "Order Status",      href: "/lis/order-status",      icon: ClipboardList },
    ],
  },
];

const inputCls =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F7F7F7] px-3 py-2.5 text-sm text-[#121212] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 focus:border-transparent focus:bg-white transition-colors";

function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const changeMut = useManagerChangePassword({
    mutation: {
      onSuccess: () => {
        toast.success("Password changed successfully");
        onClose();
      },
      onError: () => toast.error("Failed to change password. Check your current password."),
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!current || next.length < 8) return;
    changeMut.mutate({ data: { currentPassword: current, newPassword: next } });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] p-6">
        <h3 className="text-base font-semibold text-[#121212] mb-1">Change Password</h3>
        <p className="text-sm text-[#6B7280] mb-5">Enter your current password and a new one.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">Current password</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                placeholder="••••••••"
                required
                className={inputCls + " pr-10"}
              />
              <button type="button" onClick={() => setShowCurrent((v) => !v)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#374151]">
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#374151] mb-1.5">New password</label>
            <div className="relative">
              <input
                type={showNext ? "text" : "password"}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                placeholder="Min. 8 characters"
                minLength={8}
                required
                className={inputCls + " pr-10"}
              />
              <button type="button" onClick={() => setShowNext((v) => !v)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#374151]">
                {showNext ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {next.length > 0 && next.length < 8 && (
              <p className="mt-1 text-[11px] text-[#EF4D3E]">At least 8 characters required.</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="text-sm font-medium text-[#6B7280] hover:text-[#121212]">Cancel</button>
            <button type="submit" disabled={changeMut.isPending || !current || next.length < 8}
              className="flex items-center gap-2 rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#121212] hover:bg-[#e09820] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {changeMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const session = getSession();
  const displayName = [session?.firstName, session?.lastName].filter(Boolean).join(" ") || session?.email || "Manager";
  const initials = [session?.firstName?.[0], session?.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "M";

  const logoutMut = useManagerLogout({
    mutation: {
      onSuccess: () => {
        clearSession();
        router.replace("/login");
      },
      onError: () => {
        clearSession();
        router.replace("/login");
      },
    },
  });

  function handleLogout() {
    const refreshToken = session?.refreshToken;
    if (!refreshToken) {
      clearSession();
      router.replace("/login");
      return;
    }
    logoutMut.mutate({ data: { refreshToken } });
  }

  return (
    <>
      <aside
        className={`flex flex-col shrink-0 bg-[#121212] border-r border-white/[0.06] h-full transition-all duration-200 ${
          collapsed ? "w-14" : "w-60"
        }`}
      >
        {/* Brand + collapse toggle */}
        {collapsed ? (
          <div className="flex flex-col items-center gap-2 py-3 border-b border-white/[0.06]">
            <div className="h-7 w-7 rounded-lg bg-[#F5A623] flex items-center justify-center">
              <Activity className="h-4 w-4 text-[#121212]" />
            </div>
            <button
              onClick={() => setCollapsed(false)}
              className="p-1 rounded-md text-white/30 hover:text-white hover:bg-white/[0.06] transition-colors"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center h-14 px-3 border-b border-white/[0.06] gap-2">
            <div className="h-7 w-7 rounded-lg bg-[#F5A623] flex items-center justify-center shrink-0">
              <Activity className="h-4 w-4 text-[#121212]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white leading-none">Smartcare HIE</p>
              <p className="text-[10px] text-white/30 mt-0.5 leading-none font-bold uppercase tracking-widest">Manager</p>
            </div>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded-md text-white/30 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
          {NAV_SECTIONS.map((section) => (
            <div key={section.service}>
              {collapsed ? (
                <div className="mx-2 mb-1.5 border-t border-white/[0.06]" />
              ) : (
                <div className="flex items-center gap-2 px-2 mb-1.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623]">
                    {section.badge}
                  </span>
                  <span className="text-[11px] font-bold text-white/30 uppercase tracking-widest truncate">
                    {section.service}
                  </span>
                </div>
              )}

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const exact = item.href === "/lis";
                  const active = exact ? pathname === item.href : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={`flex items-center rounded-lg py-2 text-sm transition-colors ${
                          collapsed ? "justify-center px-2" : "gap-2.5 px-2.5"
                        } ${
                          active
                            ? "bg-[#F5A623]/15 text-[#F5A623] font-semibold"
                            : "text-white/50 hover:bg-white/[0.06] hover:text-white/80"
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#F5A623]" : "text-white/30"}`} />
                        {!collapsed && item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className={`border-t border-white/[0.06] ${collapsed ? "py-3 flex flex-col items-center gap-2" : "px-3 py-3"}`}>
          {collapsed ? (
            <button
              onClick={handleLogout}
              disabled={logoutMut.isPending}
              title="Sign out"
              className="p-1.5 rounded-md text-white/30 hover:text-[#EF4D3E] hover:bg-[#EF4D3E]/10 transition-colors"
            >
              {logoutMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2.5 mb-2">
                <div
                  className="h-7 w-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 text-[#F5A623]"
                  style={{ background: "rgba(245,166,35,0.2)" }}
                >
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                  {session?.email && <p className="text-[10px] text-white/40 truncate">{session.email}</p>}
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setChangePasswordOpen(true)}
                  title="Change password"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-white/40 hover:bg-white/[0.06] hover:text-white/80 transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Change password</span>
                </button>
                <button
                  onClick={handleLogout}
                  disabled={logoutMut.isPending}
                  title="Sign out"
                  className="flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-white/40 hover:bg-[#EF4D3E]/10 hover:text-[#EF4D3E] transition-colors"
                >
                  {logoutMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {changePasswordOpen && <ChangePasswordDialog onClose={() => setChangePasswordOpen(false)} />}
    </>
  );
}
