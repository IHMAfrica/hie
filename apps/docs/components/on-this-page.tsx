"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
  children?: { id: string; label: string }[];
}

export function OnThisPage({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const ids = items.flatMap((item) => [
      item.id,
      ...(item.children?.map((c) => c.id) ?? []),
    ]);

    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { rootMargin: "-20% 0% -70% 0%", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [items]);

  return (
    <nav aria-label="On this page">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-4">
        On this page
      </p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={`block text-xs py-1 transition-colors ${
                active === item.id
                  ? "text-[#F5A623] font-semibold"
                  : "text-[#6B7280] hover:text-[#121212]"
              }`}
            >
              {item.label}
            </a>
            {item.children && (
              <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-[#E5E7EB] pl-3">
                {item.children.map((child) => (
                  <li key={child.id}>
                    <a
                      href={`#${child.id}`}
                      className={`block text-xs py-0.5 transition-colors ${
                        active === child.id
                          ? "text-[#F5A623] font-semibold"
                          : "text-[#6B7280] hover:text-[#121212]"
                      }`}
                    >
                      {child.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
