"use client";

import { useState } from "react";
import type { Reservation } from "@/models/Reservation";

type UseCheckinSignatureArgs = {
	reservation: Reservation | null;
};

export const useCheckinSignature = ({
	reservation,
}: UseCheckinSignatureArgs) => {
	const [hasWrittenSignature, setHasWrittenSignature] = useState(false);
	const [savedSignature, setSavedSignature] = useState<string>("");

	return {
		hasWrittenSignature,
		setHasWrittenSignature,
		savedSignature,
		setSavedSignature,
	};
};
