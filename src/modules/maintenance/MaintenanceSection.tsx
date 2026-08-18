"use client";

import Link from "next/link";
import { Wrench, ArrowRight } from "lucide-react";
import {
  NeuCard,
  NeuPageHeader,
} from "@/components/ui/neumorphic";
import { MAINTENANCE_CATEGORIES } from "./maintenance.schema";

export const MaintenanceSection = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <NeuPageHeader
        title="Maintenance Request"
        subtitle="Pick a category to tell us what needs attention."
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
        {MAINTENANCE_CATEGORIES.map((cat) => (
          <Link
            key={cat.value}
            href={`/maintenance-request/submit?category=${cat.value}`}
            className="group"
          >
            <NeuCard className="flex flex-col items-start gap-3 h-full transition-transform group-active:scale-[0.98]">
              <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center shadow-[inset_3px_3px_6px_rgba(255,18,75,0.08),inset_-3px_-3px_6px_rgba(255,255,255,0.6)]">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{cat.label}</p>
                <p className="text-xs text-gray-400">Tap to continue</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 ml-auto mt-auto group-hover:text-brand transition-colors" />
            </NeuCard>
          </Link>
        ))}
      </div>
    </div>
  );
};
