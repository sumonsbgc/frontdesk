import type { Metadata } from "next";
import { HelpCenterSection } from "@/modules/help-center/HelpCenterSection";

export const metadata: Metadata = {
  title: "Help Center",
};

export default function HelpCenterPage() {
  return <HelpCenterSection />;
}
