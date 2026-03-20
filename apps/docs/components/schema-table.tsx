export interface SchemaField {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
}

export function SchemaTable({ fields }: { fields: SchemaField[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E5E7EB]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#F7F7F7] border-b border-[#E5E7EB]">
            <th className="text-left px-4 py-3 text-[10px] font-bold text-[#6B7280] uppercase tracking-widest w-44">
              Field
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold text-[#6B7280] uppercase tracking-widest w-36">
              Type
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold text-[#6B7280] uppercase tracking-widest w-24">
              Required
            </th>
            <th className="text-left px-4 py-3 text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">
              Description
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F7F7F7]">
          {fields.map((field) => (
            <tr
              key={field.name}
              className="bg-white hover:bg-[#FAFAFA] transition-colors"
            >
              <td className="px-4 py-3">
                <code className="text-xs font-mono font-semibold text-[#F5A623]">
                  {field.name}
                </code>
              </td>
              <td className="px-4 py-3">
                <code className="text-xs font-mono text-[#374151]">
                  {field.type}
                </code>
              </td>
              <td className="px-4 py-3">
                {field.required ? (
                  <span className="inline-flex items-center text-[10px] font-bold text-[#EF4D3E] bg-[#EF4D3E]/8 px-1.5 py-0.5 rounded">
                    Yes
                  </span>
                ) : (
                  <span className="text-xs text-[#6B7280]">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-[#6B7280] leading-relaxed">
                {field.description ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
