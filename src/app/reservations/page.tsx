import { Suspense } from "react";
import Reservations from "@/modules/reservations/Reservations";

const Page = async () => {
	return (
		<Suspense fallback={<div>Loading reservations...</div>}>
			<Reservations />
		</Suspense>
	);
};

export default Page;
