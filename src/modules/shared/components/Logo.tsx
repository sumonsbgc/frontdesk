import Image from "next/image";
import Link from "next/link";

import config from "@/lib/config";
import { verifySession } from "@/lib/session";

export const FrontDeskLogo = async () => {
	const { isAuthenticated } = await verifySession();

	return (
		<>
			<div className="shrink-0 sm:w-44 w-32 h-[42px] sm:h-12 items-center">
				<Link href={` ${isAuthenticated ? `/reservation/manage` : `/`}`}>
					<Image
						src="/icons/frontdesk-logo.svg"
						alt="frondesk Logo"
						width={170}
						height={50}
						className="w-auto h-full object-contain"
						priority
					/>
				</Link>
			</div>
		</>
	);
};

export const HospitalityDeskLogo = async () => {
	// "use cache";

	return (
		<div className="shrink-0 sm:w-44 w-32 h-[45px] items-center md:block hidden">
			<Link href={String(config?.hospitalityUrl)}>
				<Image
					src="/icons/hospitality-logo.svg"
					alt="hospitality logo"
					width={170}
					height={45}
					className="w-auto h-full object-contain"
					priority
				/>
			</Link>
		</div>
	);
};
