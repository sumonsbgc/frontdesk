import Link from "next/link";
import Image from "next/image";
import config from "@/lib/config";
import { verifySession } from "@/lib/session";

export const Header = async () => {
	const { isAuthenticated } = await verifySession();

	return (
		<header className="glass border-b border-white/60 h-[70px] sm:h-[80px] sticky top-0 z-30">
			<div className="container mx-auto h-full flex items-center justify-between px-4 sm:px-6">
				{/* Frontdesk logo */}
				<Link
					href={isAuthenticated ? "/reservation/manage" : "/"}
					className="shrink-0 flex items-center"
				>
					<Image
						src="/icons/frontdesk-logo.svg"
						alt="Metro Frontdesk"
						width={160}
						height={44}
						className="w-auto h-9 sm:h-10 object-contain"
						priority
					/>
				</Link>

				{/* Right side */}
				<div className="flex items-center gap-6">
					{/* Hospitality logo — desktop only */}
					<Link
						href={String(config?.hospitalityUrl ?? "#")}
						className="hidden md:flex items-center shrink-0"
					>
						<Image
							src="/icons/hospitality-logo.svg"
							alt="Hospitality Desk"
							width={160}
							height={40}
							className="w-auto h-9 object-contain"
							priority
						/>
					</Link>
				</div>
			</div>
		</header>
	);
};
