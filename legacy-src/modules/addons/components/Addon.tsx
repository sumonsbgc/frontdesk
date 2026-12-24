"use client";

import Image from "next/image";
import { IAddon } from "@/models/Addon";

interface AddonProps {
	addon: IAddon;
	onClick: () => void;
}

const shadow = "shadow-[inset_0_4px_4px_0_rgba(208,208,208,0.10),5px_5px_4px_0_rgba(174,174,192,0.10),-5px_-5px_8px_0_#FFF]";

const Addon = ({ addon, onClick }: AddonProps) => {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`${shadow} flex flex-col items-center py-6 sm:py-8 md:py-12 justify-center w-full h-full text-center rounded-2xl border border-[#E0E0E0] bg-white cursor-pointer transition-all duration-200 hover:border-brand hover:shadow-lg hover:-translate-y-0.5`}
		>
			<div className="size-12 sm:size-16 lg:size-[85px] mx-auto mb-2">
				<Image
					src={String(addon.icon)}
					className="w-full h-full object-contain"
					height={100}
					width={100}
					alt={addon.title}
					unoptimized
				/>
			</div>
			<h2 className="text-black text-xs sm:text-base sm:font-semibold sm:leading-[20px] mt-1 lg:font-bold">
				{addon.title}
			</h2>
		</button>
	);
};

export default Addon;
