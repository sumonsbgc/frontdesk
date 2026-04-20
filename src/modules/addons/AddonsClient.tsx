"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { IAddon } from "@/models/Addon";
import type { Reservation } from "@/models/Reservation";
import { AddonContext, handleAddonClick } from "./addonHandlers";
import AddonList from "./components/AddonList";
import SelectedAddon from "./components/SelectedAddon";
import { ExtendStayModal } from "./components/ExtendStayModal";
import { PayLaterModal } from "./components/PayLaterModal";
import { SupportModal } from "./components/SupportModal";
import { AddonSlugs } from "@/modules/shared/const";
import { useModal } from "@/lib/modal/ModalProvider";

type Props = {
  addons: Map<string, IAddon>;
  reservation: Reservation | null;
  selectedAddonSlug?: string;
};

export const AddonsClient = ({
  addons,
  reservation,
  selectedAddonSlug,
}: Props) => {
  const router = useRouter();
  const { showModal } = useModal();

  const context: AddonContext = {
    reservationId: reservation?.id || "",
    listingId: reservation?.listingId,
    confirmationCode: reservation?.confirmationCode,
  };

  const onAddonClick = useCallback(
    (addon: IAddon) => {
      if (addon.type === "modal") {
        switch (addon.slug) {
          case AddonSlugs.EXTEND_STAY:
            showModal(<ExtendStayModal reservation={reservation} />, {
              maxWidth: "max-w-[700px] sm:max-w-[860px]",
            });
            break;

          case AddonSlugs.PAY_LATER:
            showModal(<PayLaterModal addon={addon} reservation={reservation} />, {
              maxWidth: "max-w-md",
            });
            break;

          case AddonSlugs.CALL_SUPPORT:
            showModal(<SupportModal type="call" />, {
              maxWidth: "max-w-sm",
            });
            break;

          case AddonSlugs.TEXT_SUPPORT:
            showModal(<SupportModal type="text" />, {
              maxWidth: "max-w-sm",
            });
            break;
        }
        return;
      }

      handleAddonClick(addon, router, context);
    },
    [router, context, showModal, reservation],
  );

  const selectedAddon = selectedAddonSlug
    ? addons.get(selectedAddonSlug)
    : null;

  return (
    <>
      {/* Selected addon detail panel (URL-driven, params type) */}
      {selectedAddon && (
        <SelectedAddon
          addon={selectedAddon}
          reservationId={reservation?.id ?? ""}
          confirmationCode={reservation?.confirmationCode}
        />
      )}

      {/* Addon grid */}
      <AddonList addons={addons} onAddonClick={onAddonClick} />
    </>
  );
};
