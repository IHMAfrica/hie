"use client";

import { useState, useEffect } from "react";
import { cn } from "@workspace/ui/lib/utils";
import {
  LayoutDashboard, Users, Pill, Package, MessageSquare,
  CheckCircle2, Building2, ChevronLeft, Menu, Sun, Moon,
  FlaskConical, TestTube, Microscope,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@workspace/ui/components/button";
import { PharmacyPanel } from "@/components/domains/pharmacy-panel";
import { LabPanel } from "@/components/domains/lab-panel";

// ── Domain registry ───────────────────────────────────────────────────────────
//
// To add a new dashboard:
//   1. Create components/domains/<name>-panel.tsx (owns filter + sections)
//   2. Add one entry to DOMAIN_REGISTRY below — nothing else changes.
//
// ─────────────────────────────────────────────────────────────────────────────

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface DomainAccent {
  /** Icon / text colour when domain is active */
  text: string;
  /** Pill badge background in the topbar */
  badge: string;
  /** Button background in the domain switcher when active */
  switcherActive: string;
  /** Nav item background when the section is active */
  navActive: string;
}

interface DomainDef {
  id: string;
  label: string;
  icon: React.ElementType;
  accent: DomainAccent;
  nav: NavItem[];
  defaultSection: string;
  Panel: React.ComponentType<{ section: string }>;
}

const DOMAIN_REGISTRY: DomainDef[] = [
  {
    id: "pharmacy",
    label: "Pharmacy",
    icon: Pill,
    accent: {
      text: "text-primary",
      badge: "bg-primary/10 text-primary",
      switcherActive: "bg-primary/15 text-sidebar-accent-foreground",
      navActive: "bg-sidebar-accent text-sidebar-accent-foreground",
    },
    nav: [
      { id: "overview",        label: "Overview",        icon: LayoutDashboard },
      { id: "patients",        label: "Patients",        icon: Users           },
      { id: "prescriptions",   label: "Prescriptions",   icon: Pill            },
      { id: "dispensations",   label: "Dispensations",   icon: Package         },
      { id: "acknowledgements",label: "Acknowledgements",icon: MessageSquare   },
      { id: "fulfillment",     label: "Fulfillment",     icon: CheckCircle2    },
      { id: "facilities",      label: "Facilities",      icon: Building2       },
    ],
    defaultSection: "overview",
    Panel: PharmacyPanel,
  },
  {
    id: "lab",
    label: "Laboratory",
    icon: FlaskConical,
    accent: {
      text: "text-cyan-400",
      badge: "bg-cyan-500/10 text-cyan-400",
      switcherActive: "bg-cyan-500/15 text-cyan-300",
      navActive: "bg-cyan-500/20 text-cyan-300",
    },
    nav: [
      { id: "lab-overview",        label: "Overview",        icon: LayoutDashboard },
      { id: "lab-orders",          label: "Orders",          icon: FlaskConical    },
      { id: "lab-results",         label: "Results",         icon: TestTube        },
      { id: "lab-acknowledgements",label: "Acknowledgements",icon: MessageSquare   },
      { id: "lab-laboratories",    label: "Laboratories",    icon: Microscope      },
    ],
    defaultSection: "lab-overview",
    Panel: LabPanel,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function initialSectionMap(): Record<string, string> {
  return Object.fromEntries(DOMAIN_REGISTRY.map((d) => [d.id, d.defaultSection]));
}

// ── Shell ─────────────────────────────────────────────────────────────────────

export function DashboardShell() {
  const [domainId, setDomainId] = useState(DOMAIN_REGISTRY[0].id);
  // Each domain remembers its last-visited section independently
  const [sectionMap, setSectionMap] = useState<Record<string, string>>(initialSectionMap);
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => { setMounted(true); }, []);

  const isDark = theme === "dark";
  const activeDomain = DOMAIN_REGISTRY.find((d) => d.id === domainId)!;
  const activeSection = sectionMap[domainId];
  const activeNavItem = activeDomain.nav.find((n) => n.id === activeSection)!;
  const ActivePanel = activeDomain.Panel;

  function selectDomain(id: string) {
    setDomainId(id);
  }

  function selectSection(sectionId: string) {
    setSectionMap((prev) => ({ ...prev, [domainId]: sectionId }));
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      {/* ── Sidebar ── */}
      <aside className={cn(
        "flex flex-col border-r border-border bg-sidebar transition-all duration-200 shrink-0",
        collapsed ? "w-14" : "w-56"
      )}>

        {/* Logo + collapse toggle */}
        <div className={cn(
          "flex h-14 items-center border-b border-sidebar-border px-3 shrink-0",
          collapsed ? "justify-center" : "justify-between"
        )}>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-bold tracking-widest text-primary uppercase">Smartcare</span>
              <span className="text-[10px] text-sidebar-foreground/50 tracking-wider uppercase">HIE Reports</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-sidebar-foreground/60 hover:text-sidebar-foreground"
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* ── Domain switcher ── */}
        <div className={cn(
          "border-b border-sidebar-border shrink-0",
          collapsed ? "px-2 py-2" : "px-2 pt-3 pb-2"
        )}>
          {!collapsed && (
            <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30">
              Dashboard
            </p>
          )}
          <div className="flex flex-col gap-0.5">
            {DOMAIN_REGISTRY.map(({ id, label, icon: Icon, accent }) => {
              const isActive = domainId === id;
              return (
                <button
                  key={id}
                  onClick={() => selectDomain(id)}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors w-full",
                    isActive
                      ? accent.switcherActive
                      : "text-sidebar-foreground/50 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", isActive && accent.text)} />
                  {!collapsed && <span className="truncate">{label}</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Section nav (for the active domain) ── */}
        <nav className="flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto">
          {!collapsed && (
            <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30">
              Views
            </p>
          )}
          {activeDomain.nav.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => selectSection(id)}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors text-left w-full",
                  isActive
                    ? activeDomain.accent.navActive + " font-medium"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  collapsed && "justify-center px-2"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", isActive && activeDomain.accent.text)} />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Theme toggle */}
        <div className="p-2 border-t border-sidebar-border shrink-0">
          <button
            onClick={() => mounted && setTheme(isDark ? "light" : "dark")}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm w-full transition-colors",
              "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              collapsed && "justify-center px-2"
            )}
          >
            <span className="relative h-4 w-4 shrink-0">
              <Sun className={cn(
                "absolute inset-0 h-4 w-4 transition-all duration-300 ease-in-out",
                mounted && isDark ? "rotate-0 opacity-100 scale-100" : "rotate-90 opacity-0 scale-50"
              )} />
              <Moon className={cn(
                "absolute inset-0 h-4 w-4 transition-all duration-300 ease-in-out",
                mounted && !isDark ? "rotate-0 opacity-100 scale-100" : "-rotate-90 opacity-0 scale-50"
              )} />
            </span>
            {!collapsed && (
              <span className="transition-opacity duration-200">
                {mounted ? (isDark ? "Light mode" : "Dark mode") : "Toggle theme"}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Header */}
        <header className="flex h-14 items-center border-b border-border bg-card/40 px-6 shrink-0 gap-2">
          <activeNavItem.icon className={cn("h-4 w-4", activeDomain.accent.text)} />
          <h1 className="text-sm font-semibold tracking-wide">{activeNavItem.label}</h1>
          <span className={cn(
            "ml-auto text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full",
            activeDomain.accent.badge
          )}>
            {activeDomain.label}
          </span>
        </header>

        {/* Active domain panel — owns its filter bar + scroll area + sections */}
        <ActivePanel section={activeSection} />
      </div>

    </div>
  );
}
