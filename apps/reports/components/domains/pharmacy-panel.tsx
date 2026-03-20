"use client";

import { useState } from "react";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import { FilterBar } from "@/components/filter-bar";
import { OverviewSection } from "@/components/sections/overview";
import { PatientsSection } from "@/components/sections/patients";
import { PrescriptionsSection } from "@/components/sections/prescriptions";
import { DispensationsSection } from "@/components/sections/dispensations";
import { AcknowledgementsSection } from "@/components/sections/acknowledgements";
import { FulfillmentSection } from "@/components/sections/fulfillment";
import { FacilitiesSection } from "@/components/sections/facilities";
import type { DateRangeFilter } from "@/types/generated/graphql";

interface PharmacyPanelProps {
  section: string;
}

export function PharmacyPanel({ section }: PharmacyPanelProps) {
  const [filter, setFilter] = useState<DateRangeFilter | undefined>(undefined);

  return (
    <>
      <FilterBar onApply={setFilter} />
      <ScrollArea className="flex-1">
        <main className="p-6">
          {section === "overview" && <OverviewSection filter={filter} />}
          {section === "patients" && <PatientsSection filter={filter} />}
          {section === "prescriptions" && <PrescriptionsSection filter={filter} />}
          {section === "dispensations" && <DispensationsSection filter={filter} />}
          {section === "acknowledgements" && <AcknowledgementsSection filter={filter} />}
          {section === "fulfillment" && <FulfillmentSection filter={filter} />}
          {section === "facilities" && <FacilitiesSection filter={filter} />}
        </main>
      </ScrollArea>
    </>
  );
}
