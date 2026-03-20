"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  {
    group: "Getting Started",
    items: [{ label: "Overview", href: "/" }],
  },
  {
    group: "Authentication",
    items: [{ label: "Get Access Token", href: "/docs/authentication" }],
  },
  {
    group: "API Reference",
    items: [{ label: "Clients", href: "/docs/clients" }],
  },
  {
    group: "Sandbox",
    items: [{ label: "API Explorer", href: "/docs/sandbox" }],
  },
];

export function DocsNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-7">
      {sections.map((section) => (
        <div key={section.group}>
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-white/30">
            {section.group}
          </p>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              // Match root exactly; for others, match prefix
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-[#F5A623]/15 text-[#F5A623] font-semibold"
                        : "text-white/50 hover:bg-white/[0.06] hover:text-white/80"
                    }`}
                  >
                    {active && (
                      <span className="mr-2 h-4 w-0.5 rounded-full bg-[#F5A623] shrink-0" />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
