"use client";

import { useState } from "react";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import { LabFilterBar } from "@/components/lab-filter-bar";
import { LabOverviewSection } from "@/components/sections/lab-overview";
import { LabOrdersSection } from "@/components/sections/lab-orders";
import { LabResultsSection } from "@/components/sections/lab-results";
import { LabAcknowledgementsSection } from "@/components/sections/lab-acknowledgements";
import { LabLaboratoriesSection } from "@/components/sections/lab-laboratories";
import type { LabFilter } from "@/types/generated/graphql";

interface LabPanelProps {
  section: string;
}

export function LabPanel({ section }: LabPanelProps) {
  const [filter, setFilter] = useState<LabFilter | undefined>(undefined);

  return (
    <>
      <LabFilterBar onApply={setFilter} />
      <ScrollArea className="flex-1">
        <main className="p-6">
          {section === "lab-overview" && <LabOverviewSection filter={filter} />}
          {section === "lab-orders" && <LabOrdersSection filter={filter} />}
          {section === "lab-results" && <LabResultsSection filter={filter} />}
          {section === "lab-acknowledgements" && <LabAcknowledgementsSection filter={filter} />}
          {section === "lab-laboratories" && <LabLaboratoriesSection filter={filter} />}
        </main>
      </ScrollArea>
    </>
  );
}
