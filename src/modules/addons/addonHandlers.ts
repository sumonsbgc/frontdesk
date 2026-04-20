import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { IAddon } from "@/models/Addon";
import { AddonSlugs } from "@/modules/shared/const";
import type { ReactNode } from "react";

export interface AddonContext {
	reservationId: string;
	listingId?: string;
	confirmationCode?: string;
}

const redirectRoutes: Record<string, (ctx: AddonContext) => string> = {
	[AddonSlugs.MARKET_PLACE]: (ctx) =>
		`/marketplace/${ctx.reservationId}/${ctx.listingId}`,
	[AddonSlugs.MAINTENANCE_REQUEST]: () => "/maintenance-request",
	[AddonSlugs.CHANGE_RESERVATION]: () => "/reservations",
	[AddonSlugs.RESERVATION_DETAILS]: (ctx) =>
		`/reservations/${ctx.confirmationCode}`,
	[AddonSlugs.DOOR_CODE]: (ctx) => `/door-code/${ctx.reservationId}`,
};

const addonHandlers = {
	redirect: (addon: IAddon, router: AppRouterInstance, ctx: AddonContext) => {
		const routeFn = redirectRoutes[addon.slug];
		if (routeFn) router.push(routeFn(ctx));
	},
	params: (addon: IAddon, router: AppRouterInstance) => {
		router.push(`/reservation/manage?addon=${addon.slug}`);
	},
	/**
	 * Modal type — call showModal() with the component to render.
	 * The actual component is resolved by the caller (AddonsClient).
	 */
	modal: (
		addon: IAddon,
		_router: AppRouterInstance,
		_ctx: AddonContext,
		showModal: (component: ReactNode) => void,
		component: ReactNode,
	) => {
		showModal(component);
	},
};

/**
 * Handle addon clicks.
 * - `redirect` and `params` are handled here.
 * - `modal` is handled here via the global `showModal` from ModalProvider.
 * Pass `showModal` and a pre-built ReactNode for modal types.
 */
export const handleAddonClick = (
	addon: IAddon,
	router: AppRouterInstance,
	ctx: AddonContext,
	showModal?: (component: ReactNode) => void,
	modalComponent?: ReactNode,
) => {
	if (!addon.slug || !addon.type) return;

	if (addon.type === "modal") {
		if (showModal && modalComponent) {
			addonHandlers.modal(addon, router, ctx, showModal, modalComponent);
		}
		return;
	}

	const handler = addonHandlers[addon.type as "redirect" | "params"];
	handler?.(addon, router, ctx);
};
