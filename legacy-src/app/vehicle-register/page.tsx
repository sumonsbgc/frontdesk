import type { Metadata } from "next";
import { VehicleRegisterSection } from "@/modules/vehicle-register/VehicleRegisterSection";

export const metadata: Metadata = {
  title: "Vehicle Registration",
};

export default function VehicleRegisterPage() {
  return <VehicleRegisterSection />;
}
