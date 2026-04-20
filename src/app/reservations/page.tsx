import { Suspense } from "react";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/session";
import Reservations from "@/modules/reservations/Reservations";

const ReservationsLoading = () => (
	<div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
		<div className="h-9 w-56 skeleton rounded-lg mb-8" />
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
			{[0, 1].map((i) => (
				<div
					key={i}
					className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden"
				>
					<div className="w-full h-52 skeleton" />
					<div className="p-5 space-y-3">
						<div className="h-5 w-3/4 skeleton rounded-lg" />
						<div className="h-4 w-1/2 skeleton rounded-lg" />
						<div className="h-4 w-2/3 skeleton rounded-lg" />
						<div className="flex justify-between items-center pt-3 border-t border-gray-100">
							<div className="h-6 w-20 skeleton rounded-lg" />
							<div className="h-10 w-28 skeleton rounded-full" />
						</div>
					</div>
				</div>
			))}
		</div>
	</div>
);

const ReservationsContent = async () => {
	const { isAuthenticated } = await verifySession();
	if (!isAuthenticated) redirect("/");
	return <Reservations />;
};

const Page = async () => {
	return (
		<Suspense fallback={<ReservationsLoading />}>
			<ReservationsContent />
		</Suspense>
	);
};

export default Page;
