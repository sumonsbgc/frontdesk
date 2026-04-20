"use client";

import type { Reservation } from "@/models/Reservation";
import type { PetType, WaiverField } from "./checkin.types";
import { useCheckinFlowState } from "./hooks/useCheckinFlowState";
import { CheckinView } from "./CheckinView";

type Props = {
	reservation: Reservation | null;
	petOptions: PetType[];
	damageWaiver: WaiverField | null;
	securityDeposit: WaiverField | null;
	initialStep?: number;
};

export const CheckinShell = (props: Props) => {
	const flowState = useCheckinFlowState(props);
	return <CheckinView flowState={flowState} />;
};
