import { Suspense } from "react";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/session";
import {
	getCheckinReservation,
	getPetTypes,
	getWaiverOptions,
} from "@/modules/checkin/services/getCheckinData";
import { CheckinShell } from "@/modules/checkin/CheckinShell";
import { Spinner } from "@/modules/shared/components/Spinner";

type Props = {
	params: Promise<{ confirmationCode: string }>;
	searchParams: Promise<{ step?: string }>;
};

const CheckinPageContent = async ({ params, searchParams }: Props) => {
	const [{ confirmationCode }, { step: stepParam }] = await Promise.all([
		params,
		searchParams,
	]);

	const { isAuthenticated } = await verifySession();
	if (!isAuthenticated) {
		redirect("/");
	}

	const [reservation, petTypes, waiverOptions] = await Promise.all([
		getCheckinReservation(confirmationCode),
		getPetTypes(),
		getWaiverOptions(),
	]);

	const initialStep = Math.max(
		0,
		Math.min(parseInt(stepParam ?? "0", 10) || 0, 3),
	);
	console.log("Fetched pet list:", petTypes); // Debug log to check fetched reservation data
	return (
		<CheckinShell
			reservation={reservation}
			petOptions={petTypes}
			damageWaiver={waiverOptions.damageWaiver}
			securityDeposit={waiverOptions.securityDeposit}
			initialStep={initialStep}
		/>
	);
};

const CheckinPage = ({ params, searchParams }: Props) => {
	return (
		<Suspense
			fallback={
				<div className="min-h-screen bg-[--layout] flex items-center justify-center">
					<Spinner />
				</div>
			}
		>
			<CheckinPageContent params={params} searchParams={searchParams} />
		</Suspense>
	);
};

export default CheckinPage;
