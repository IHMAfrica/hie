// Brand-aligned HTTP method badges
// GET  → teal  (#2DCCB0) — success / read
// POST → orange (#F5A623) — create / action
// PUT / PATCH → amber tones
// DELETE → coral red

const styles: Record<string, { bg: string; text: string; ring: string }> = {
  GET: {
    bg: "rgba(45, 204, 176, 0.12)",
    text: "#2DCCB0",
    ring: "rgba(45, 204, 176, 0.25)",
  },
  POST: {
    bg: "rgba(245, 166, 35, 0.12)",
    text: "#F5A623",
    ring: "rgba(245, 166, 35, 0.25)",
  },
  PUT: {
    bg: "rgba(255, 200, 61, 0.12)",
    text: "#d4a020",
    ring: "rgba(255, 200, 61, 0.25)",
  },
  PATCH: {
    bg: "rgba(245, 166, 35, 0.08)",
    text: "#c4831a",
    ring: "rgba(245, 166, 35, 0.2)",
  },
  DELETE: {
    bg: "rgba(239, 77, 62, 0.12)",
    text: "#EF4D3E",
    ring: "rgba(239, 77, 62, 0.25)",
  },
};

const fallback = {
  bg: "rgba(255,255,255,0.06)",
  text: "rgba(255,255,255,0.5)",
  ring: "rgba(255,255,255,0.1)",
};

export function MethodBadge({
  method,
  compact = false,
}: {
  method: string;
  compact?: boolean;
}) {
  const s = styles[method] ?? fallback;

  return (
    <span
      className={`inline-flex items-center rounded font-bold font-mono shrink-0 ring-1 ${
        compact ? "px-1.5 py-0 text-[10px]" : "px-2 py-0.5 text-xs"
      }`}
      style={{
        backgroundColor: s.bg,
        color: s.text,
        ringColor: s.ring,
        boxShadow: `inset 0 0 0 1px ${s.ring}`,
      }}
    >
      {method}
    </span>
  );
}
