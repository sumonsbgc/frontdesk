"use client";

import { useState } from "react";
import type { TWaiverType } from "../checkin.types";

export const useCheckinWaiver = () => {
	const [depositWaiverType, setDepositWaiverType] =
		useState<TWaiverType>("damage-waiver");

	return { depositWaiverType, setDepositWaiverType };
};
