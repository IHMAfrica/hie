export function StatusBadge({ active }: { active?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
        active
          ? "bg-[#2DCCB0]/10 text-[#2DCCB0] ring-1 ring-[#2DCCB0]/20"
          : "bg-[#F3F4F6] text-[#6B7280] ring-1 ring-[#E5E7EB]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#2DCCB0]" : "bg-[#9CA3AF]"}`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}
