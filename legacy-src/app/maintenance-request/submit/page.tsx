import { Suspense } from "react";
import type { Metadata } from "next";
import { SubmitRequestSection } from "@/modules/maintenance/SubmitRequestSection";

export const metadata: Metadata = {
  title: "Submit Maintenance Request",
};

export default function SubmitMaintenancePage() {
  return (
    <Suspense>
      <SubmitRequestSection />
    </Suspense>
  );
}
