import type { Metadata } from "next";
import { MaintenanceSection } from "@/modules/maintenance/MaintenanceSection";

export const metadata: Metadata = {
  title: "Maintenance Request",
};

export default function MaintenanceRequestPage() {
  return <MaintenanceSection />;
}
