"use client";

import { IAddon } from "@/models/Addon";
import { AddonSlugs } from "@/modules/shared/const";
import ShowSelectedAddon from "./ShowSelectedAddon";
import AddonDetailPanel from "./AddonDetailPanel";
import ServiceRequestPanel from "./ServiceRequestPanel";

interface SelectedAddonProps {
  addon: IAddon;
  reservationId: string;
  confirmationCode?: string;
}

const SelectedAddon = ({
  addon,
  reservationId,
  confirmationCode,
}: SelectedAddonProps) => {
  if (!addon) return null;

  // Service request has its own panel with checkboxes
  if (addon.slug === AddonSlugs.MAINTENANCE_REQUEST) {
    return <ServiceRequestPanel addon={addon} />;
  }

  // Cart flow addons (early check-in, late check-out, add pets)
  const cartAddons: Set<string> = new Set([
    AddonSlugs.EARLY_CHECK_IN,
    AddonSlugs.LATE_CHECK_OUT,
    AddonSlugs.ADD_PETS,
  ]);

  if (cartAddons.has(addon.slug)) {
    return (
      <ShowSelectedAddon
        addon={addon}
        reservationId={reservationId}
        confirmationCode={confirmationCode}
      />
    );
  }

  return (
    <AddonDetailPanel
      addon={addon}
      reservationId={reservationId}
      confirmationCode={confirmationCode}
    />
  );
};

export default SelectedAddon;
