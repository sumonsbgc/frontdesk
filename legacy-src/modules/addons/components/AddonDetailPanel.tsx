"use client";

import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IAddon } from "@/models/Addon";
import { AddonSlugs } from "@/modules/shared/const";
import { submitAddonAction } from "../services/submitAddon";

interface AddonDetailPanelProps {
	addon: IAddon;
	reservationId: string;
	confirmationCode?: string;
}

const SUPPORT_PHONE = "1-800-000-0000";

const AddonDetailPanel = ({
	addon,
	reservationId,
	confirmationCode,
}: AddonDetailPanelProps) => {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);
	const [petCount, setPetCount] = useState(1);

	const goBack = () => router.push("/reservation/manage");

	useEffect(() => {
		if (success) {
			const timeout = setTimeout(() => goBack(), 1500);
			return () => clearTimeout(timeout);
		}
	}, [success]);

	const handleSubmit = (amount: number) => {
		setError(null);
		startTransition(async () => {
			const result = await submitAddonAction({
				reservationId,
				confirmationCode,
				addonSlug: addon.slug,
				addonTitle: addon.title,
				amount,
				petCount: addon.slug === AddonSlugs.ADD_PETS ? petCount : undefined,
			});

			if (result.success) {
				setSuccess(true);
			} else {
				setError(result.message || "Something went wrong. Please try again.");
			}
		});
	};

	const isSupportAddon =
		addon.slug === AddonSlugs.CALL_SUPPORT ||
		addon.slug === AddonSlugs.TEXT_SUPPORT;

	const isPetAddon = addon.slug === AddonSlugs.ADD_PETS;

	const petTotal = isPetAddon
		? addon.dailyPetFee * petCount + addon.sanitizationFee
		: 0;

	return (
		<div className="rounded-2xl border border-gray-200 shadow-sm mb-6 bg-white overflow-hidden">
			<div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
				<button
					type="button"
					onClick={goBack}
					className="flex items-center justify-center size-8 rounded-full hover:bg-gray-100 transition-colors"
					aria-label="Go back"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 20 20"
						fill="currentColor"
						className="size-5 text-gray-600"
					>
						<path
							fillRule="evenodd"
							d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
							clipRule="evenodd"
						/>
					</svg>
				</button>
				<h2 className="text-lg font-semibold text-gray-900">{addon.title}</h2>
			</div>

			<div className="px-5 py-6">
				{error && (
					<div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
						{error}
					</div>
				)}

				{success && (
					<div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
						Successfully added! Redirecting...
					</div>
				)}

				<div className="flex flex-col items-center mb-5">
					<Image
						src={String(addon.icon)}
						width={80}
						height={80}
						alt={addon.title}
						className="object-contain"
						unoptimized
					/>
					{addon.price > 0 && !isPetAddon && (
						<p className="text-brand text-lg font-bold mt-3">
							${addon.price.toFixed(2)}
						</p>
					)}
				</div>

				{addon.description && (
					<div
						className="text-sm text-gray-600 leading-relaxed mb-5 prose prose-sm max-w-none"
						dangerouslySetInnerHTML={{ __html: addon.description }}
					/>
				)}

				{isPetAddon && (
					<PetSelector
						petCount={petCount}
						setPetCount={setPetCount}
						dailyPetFee={addon.dailyPetFee}
						sanitizationFee={addon.sanitizationFee}
						total={petTotal}
					/>
				)}

				{isSupportAddon && <SupportCTA slug={addon.slug} />}

				{!isSupportAddon && !success && (
					<button
						type="button"
						onClick={() => handleSubmit(isPetAddon ? petTotal : addon.price)}
						disabled={isPending}
						className="w-full bg-brand text-white rounded-full py-3 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
					>
						{isPending ? (
							<span className="loader-spinner border-white/50 border-t-white" />
						) : (
							"Confirm"
						)}
					</button>
				)}
			</div>
		</div>
	);
};

export default AddonDetailPanel;

function PetSelector({
	petCount,
	setPetCount,
	dailyPetFee,
	sanitizationFee,
	total,
}: {
	petCount: number;
	setPetCount: (count: number) => void;
	dailyPetFee: number;
	sanitizationFee: number;
	total: number;
}) {
	return (
		<div className="mb-5 space-y-4">
			<div>
				<p className="text-sm font-medium text-gray-700 mb-2">Number of pets</p>
				<div className="flex gap-3">
					{[1, 2].map((count) => (
						<button
							key={count}
							type="button"
							onClick={() => setPetCount(count)}
							className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
								petCount === count
									? "border-brand bg-brand/10 text-brand"
									: "border-gray-200 text-gray-600 hover:border-gray-300"
							}`}
						>
							{count} {count === 1 ? "Pet" : "Pets"}
						</button>
					))}
				</div>
			</div>

			<div className="rounded-xl bg-gray-50 p-4 space-y-2 text-sm">
				<div className="flex justify-between text-gray-600">
					<span>
						Daily pet fee ({petCount} {petCount === 1 ? "pet" : "pets"})
					</span>
					<span>${(dailyPetFee * petCount).toFixed(2)}</span>
				</div>
				<div className="flex justify-between text-gray-600">
					<span>Sanitization fee</span>
					<span>${sanitizationFee.toFixed(2)}</span>
				</div>
				<div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
					<span>Total</span>
					<span className="text-brand">${total.toFixed(2)}</span>
				</div>
			</div>
		</div>
	);
}

function SupportCTA({ slug }: { slug: string }) {
	const isCall = slug === AddonSlugs.CALL_SUPPORT;

	return (
		<div className="mb-5">
			<a
				href={isCall ? `tel:${SUPPORT_PHONE}` : `sms:${SUPPORT_PHONE}`}
				className="w-full bg-brand text-white rounded-full py-3 font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
			>
				{isCall ? (
					<>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 20 20"
							fill="currentColor"
							className="size-4"
						>
							<path
								fillRule="evenodd"
								d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 006.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 011.767-1.052l3.223.716A1.5 1.5 0 0118 15.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 012.43 8.326 13.019 13.019 0 012 5V3.5z"
								clipRule="evenodd"
							/>
						</svg>
						Call Support
					</>
				) : (
					<>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 20 20"
							fill="currentColor"
							className="size-4"
						>
							<path
								fillRule="evenodd"
								d="M3.43 2.524A41.29 41.29 0 0110 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 01-5.183.501.78.78 0 00-.528.224l-3.579 3.58A.75.75 0 016 17.25v-3.443a41.033 41.033 0 01-2.57-.33C2.012 13.246 1 11.986 1 10.574V5.426c0-1.413.993-2.67 2.43-2.902z"
								clipRule="evenodd"
							/>
						</svg>
						Text Support
					</>
				)}
			</a>
		</div>
	);
}
