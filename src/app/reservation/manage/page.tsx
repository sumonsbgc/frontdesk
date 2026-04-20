import { Suspense } from "react";
import Addons from "@/modules/addons/Addons";
import { AddonSkeletons } from "@/modules/addons/components/skeletons/AddonSkeletons";

interface PageProps {
	searchParams: Promise<{ addon?: string }>;
}

const AddonListPage = async ({ searchParams }: PageProps) => {
	return (
		<div className="flex justify-center px-4 py-4">
			<div className="bg-white w-full max-w-324 min-h-screen sm:min-h-0 sm:rounded-[33px] py-4 px-4 pb-12">
				<Suspense fallback={<AddonSkeletons />}>
					<Addons searchParams={searchParams} />
				</Suspense>
			</div>
		</div>
	);
};

export default AddonListPage;
