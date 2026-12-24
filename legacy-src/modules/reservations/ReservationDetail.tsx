"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
	ArrowLeft,
	Calendar,
	CreditCard,
	Receipt,
	CheckCircle,
	Clock,
	User,
	Mail,
	Phone,
	MapPin,
	ClipboardCheck,
	PawPrint,
	Car,
	UserPlus,
	Shield,
	FileCheck,
	Eye,
	ChevronDown,
} from "lucide-react";
import type { Reservation } from "@/models/Reservation";
import { formatDate, moneyFormat } from "@/lib/helpers";
import { useModal } from "@/lib/modal/ModalProvider";
import { DocumentPreviewModal } from "./components/DocumentPreviewModal";

type Props = {
	reservation: Reservation;
};

const SectionHeader = ({
	icon: Icon,
	label,
	tone = "gray",
	trailing,
	isOpen,
	onToggle,
}: {
	icon: React.ComponentType<{ className?: string }>;
	label: string;
	tone?: "gray" | "green" | "amber" | "blue";
	trailing?: React.ReactNode;
	isOpen?: boolean;
	onToggle?: () => void;
}) => {
	const toneClasses = {
		gray: "bg-gray-50 text-gray-500",
		green: "bg-green-50 text-green-600",
		amber: "bg-amber-50 text-amber-600",
		blue: "bg-blue-50 text-blue-600",
	}[tone];

	const content = (
		<>
			<span
				className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${toneClasses}`}
			>
				<Icon className="w-3.5 h-3.5" />
			</span>
			<h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
				{label}
			</h3>
			{trailing && (
				<span className="ml-auto text-sm font-bold text-gray-500 normal-case tracking-normal">
					{trailing}
				</span>
			)}
			{onToggle && (
				<ChevronDown
					className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
						isOpen ? "rotate-180" : ""
					} ${trailing ? "" : "ml-auto"}`}
				/>
			)}
		</>
	);

	if (onToggle) {
		return (
			<button
				type="button"
				onClick={onToggle}
				aria-expanded={isOpen}
				className="w-full px-5 py-4 border-b border-gray-100 flex items-center gap-2.5 hover:bg-gray-50/60 transition-colors text-left"
			>
				{content}
			</button>
		);
	}

	return (
		<div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2.5">
			{content}
		</div>
	);
};

const KeyCardChip = () => (
	<div className="relative w-9 h-6 rounded-[5px] bg-gradient-to-br from-zinc-100 via-white to-zinc-300 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] shrink-0 overflow-hidden">
		<div className="absolute inset-0 flex flex-col justify-center gap-[2.5px] px-1.5">
			<div className="h-[1.5px] rounded-full bg-zinc-400/50" />
			<div className="h-[1.5px] rounded-full bg-zinc-400/50" />
			<div className="h-[1.5px] rounded-full bg-zinc-400/50" />
		</div>
	</div>
);

// Ticket-style tear line: the two notches sit half off the card edge and
// get clipped by the card's own overflow-hidden, reading as a punched-out hole.
const Perforation = () => (
	<div className="relative border-t border-dashed border-gray-200">
		<span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--layout)] border border-gray-100" />
		<span className="absolute right-0 top-0 translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--layout)] border border-gray-100" />
	</div>
);

export const ReservationDetail = ({ reservation }: Props) => {
	const router = useRouter();
	const { showModal } = useModal();
	const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
	const [isPaymentsOpen, setIsPaymentsOpen] = useState(false);
	const {
		id,
		listingId,
		listing,
		confirmationCode,
		checkIn,
		checkOut,
		createdAt,
		status,
		checkinFormStatus,
		guest,
		guestsCount,
		petCount,
		petTypes,
		vehicleCount,
		vehicleList,
		additionalGuestCount,
		additionalGuestList,
		identityDocs,
		selfies,
		invoiceItems,
		payments,
	} = reservation;

	const isConfirmed =
		status?.toLowerCase() === "confirmed" ||
		status?.toLowerCase() === "checked_in";
	const isCheckedIn = Boolean(checkinFormStatus);

	// Whichever waiver type the property uses (security deposit or damage
	// waiver), a payment record flagged isSecurityDeposit means it was submitted.
	const isSecurityDepositSubmitted = Boolean(
		payments?.some((p) => p.isSecurityDeposit),
	);

	const documents = [...(identityDocs ?? []), ...(selfies ?? [])];

	const hasPets = Boolean(petCount) || Boolean(petTypes?.length);
	const hasVehicles = Boolean(vehicleCount) || Boolean(vehicleList?.length);
	const hasExtraGuests =
		Boolean(additionalGuestCount) || Boolean(additionalGuestList?.length);

	return (
		<div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
			{/* Back button */}
			<button
				type="button"
				onClick={() => router.push("/reservations")}
				className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-6"
			>
				<ArrowLeft className="w-4 h-4" />
				Back to Reservations
			</button>

			{/* Property banner */}
			{listing?.picture ? (
				<div className="relative w-full h-48 sm:h-64 rounded-2xl overflow-hidden mb-6">
					<Image
						src={listing.picture}
						alt={listing.title || listing.nickname || "Property"}
						fill
						className="object-cover"
						unoptimized
					/>
					<div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
					<div className="absolute bottom-4 left-5 right-5">
						<h1 className="text-xl sm:text-2xl font-bold text-white">
							{listing.title || listing.nickname}
						</h1>
						{listing.address && (
							<p className="text-sm text-white/80 mt-0.5">{listing.address}</p>
						)}
						{(listing.propertyType || listing.bedrooms || listing.beds) && (
							<div className="flex items-center gap-2 flex-wrap mt-2.5">
								{listing.propertyType && (
									<span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold text-white bg-white/15 border border-white/25 backdrop-blur-sm">
										{listing.propertyType}
									</span>
								)}
								{(listing.bedrooms || listing.beds) && (
									<span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold text-white bg-white/15 border border-white/25 backdrop-blur-sm">
										{listing.bedrooms ?? 0} bed
										{listing.bedrooms === 1 ? "" : "s"} · {listing.beds ?? 0}{" "}
										bunk
										{listing.beds === 1 ? "" : "s"}
									</span>
								)}
							</div>
						)}
					</div>
				</div>
			) : (
				(listing?.title || listing?.nickname || listing?.address) && (
					<div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 mb-6">
						<h1 className="text-xl font-bold text-gray-900">
							{listing.title || listing.nickname}
						</h1>
						{listing.address && (
							<p className="text-sm text-gray-500 mt-0.5">{listing.address}</p>
						)}
						{(listing.propertyType || listing.bedrooms || listing.beds) && (
							<div className="flex items-center gap-2 flex-wrap mt-2.5">
								{listing.propertyType && (
									<span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold text-gray-600 bg-gray-100">
										{listing.propertyType}
									</span>
								)}
								{(listing.bedrooms || listing.beds) && (
									<span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold text-gray-600 bg-gray-100">
										{listing.bedrooms ?? 0} bed
										{listing.bedrooms === 1 ? "" : "s"} · {listing.beds ?? 0}{" "}
										bunk
										{listing.beds === 1 ? "" : "s"}
									</span>
								)}
							</div>
						)}
					</div>
				)
			)}

			{/* Key card — reservation summary */}
			<div className="step-enter bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden mb-6">
				<div className="h-1 bg-linear-to-r from-brand to-brand-dark" />

				{/* Row 1 — confirmation + IDs */}
				<div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-8 px-5 sm:px-6 py-5">
					<div className="flex items-center gap-3">
						<KeyCardChip />
						<div>
							<span className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.12em] block">
								Confirmation
							</span>
							<span className="text-lg font-bold text-gray-900 font-mono tracking-wider">
								{confirmationCode}
							</span>
						</div>
					</div>

					<div className="flex flex-wrap gap-6">
						{id && (
							<div>
								<span className="text-[11px] text-gray-400 uppercase tracking-wide block">
									Reservation ID
								</span>
								<span className="text-xs font-mono text-gray-500">{id}</span>
							</div>
						)}
						{listingId && (
							<div>
								<span className="text-[11px] text-gray-400 uppercase tracking-wide block">
									Listing ID
								</span>
								<span className="text-xs font-mono text-gray-500">
									{listingId}
								</span>
							</div>
						)}
					</div>
				</div>

				<Perforation />

				{/* Row 2 — stay dates */}
				<div className="flex flex-wrap items-center gap-8 px-5 sm:px-6 py-5">
					<div className="flex items-center gap-2">
						<Calendar className="w-4 h-4 text-brand" />
						<div>
							<span className="text-xs text-gray-400 block">Check-in</span>
							<span className="text-sm font-bold text-gray-800">
								{formatDate(checkIn)}
							</span>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<Calendar className="w-4 h-4 text-brand" />
						<div>
							<span className="text-xs text-gray-400 block">Check-out</span>
							<span className="text-sm font-bold text-gray-800">
								{formatDate(checkOut)}
							</span>
						</div>
					</div>

					{createdAt && (
						<div className="flex items-center gap-2">
							<Clock className="w-4 h-4 text-gray-400" />
							<div>
								<span className="text-xs text-gray-400 block">
									Reservation Created
								</span>
								<span className="text-sm font-bold text-gray-800">
									{formatDate(createdAt, "MMM D, YYYY · h:mm A")}
								</span>
							</div>
						</div>
					)}
				</div>

				<Perforation />

				{/* Row 3 — status */}
				<div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 sm:px-6 py-4 bg-gray-50/60">
					<div className="flex items-center gap-2">
						<span className="text-xs text-gray-400">Status</span>
						<span
							className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
								isConfirmed
									? "bg-green-100 text-green-700"
									: "bg-gray-100 text-gray-600"
							}`}
						>
							{status || "Unknown"}
						</span>
					</div>

					<div className="flex items-center gap-2">
						<span className="text-xs text-gray-400">Check-in Form</span>
						{isCheckedIn ? (
							<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
								<ClipboardCheck className="w-3 h-3" />
								Submitted
							</span>
						) : (
							<Link
								href={`/reservation/checkin/${confirmationCode}`}
								className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
							>
								Pending — Complete Now
							</Link>
						)}
					</div>

					<div className="flex items-center gap-2">
						<span className="text-xs text-gray-400">Security Deposit</span>
						{isSecurityDepositSubmitted ? (
							<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
								<Shield className="w-3 h-3" />
								Submitted
							</span>
						) : (
							<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
								Not Submitted
							</span>
						)}
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
				{/* Guest Details */}
				<div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
					<SectionHeader icon={User} label="Guest Details" />

					{guest ? (
						<div className="px-5 py-5">
							<div className="flex items-center gap-3">
								{guest?.picture?.Thumbnail ? (
									<div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0 ring-2 ring-gray-50">
										<Image
											src={guest?.picture?.Thumbnail}
											alt={guest?.fullName || "Guest"}
											fill
											className="object-cover"
											unoptimized
										/>
									</div>
								) : (
									<div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center shrink-0 ring-2 ring-gray-50">
										<User className="w-6 h-6 text-gray-400" />
									</div>
								)}
								<div className="min-w-0">
									<p className="text-base font-bold text-gray-900 truncate">
										{guest?.fullName || "—"}
									</p>
									<span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
										{guestsCount} {guestsCount === 1 ? "Guest" : "Guests"}
									</span>
								</div>
							</div>

							{(guest?.email || guest?.phone || guest?.hometown) && (
								<div className="mt-4 pt-4 border-t border-gray-50 space-y-2.5">
									{guest?.email && (
										<p className="flex items-center gap-2 text-sm text-gray-600 min-w-0">
											<Mail className="w-4 h-4 text-gray-400 shrink-0" />
											<span className="truncate">{guest.email}</span>
										</p>
									)}
									{guest?.phone && (
										<p className="flex items-center gap-2 text-sm text-gray-600">
											<Phone className="w-4 h-4 text-gray-400 shrink-0" />
											{guest.phone}
										</p>
									)}
									{guest?.hometown && (
										<p className="flex items-center gap-2 text-sm text-gray-600">
											<MapPin className="w-4 h-4 text-gray-400 shrink-0" />
											{guest.hometown}
										</p>
									)}
								</div>
							)}
						</div>
					) : (
						<div className="px-5 py-8 text-center text-sm text-gray-400">
							No guest details available
						</div>
					)}
				</div>

				{/* Trip extras */}
				<div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
					<SectionHeader icon={UserPlus} label="Trip Extras" />
					<div className="divide-y divide-gray-50">
						<div className="flex items-start gap-3 px-5 py-3.5">
							<PawPrint className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
							<div className="min-w-0">
								<p className="text-sm font-medium text-gray-700">Pets</p>
								<p className="text-sm text-gray-800 mt-0.5">
									{hasPets ? (
										<>
											{petCount} {petCount === 1 ? "pet" : "pets"}
											{petTypes?.length ? ` (${petTypes.join(", ")})` : ""}
										</>
									) : (
										<span className="text-gray-400">No</span>
									)}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-3 px-5 py-3.5">
							<Car className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
							<div className="min-w-0">
								<p className="text-sm font-medium text-gray-700">Vehicles</p>
								<p className="text-sm text-gray-800 mt-0.5">
									{hasVehicles ? (
										<>
											{vehicleCount ?? vehicleList?.length}{" "}
											{(vehicleCount ?? vehicleList?.length) === 1
												? "vehicle"
												: "vehicles"}
											{vehicleList?.length
												? ` (${vehicleList
														.map((v) =>
															[v.vehicle_number, v.vehicle_type]
																.filter(Boolean)
																.join(" · "),
														)
														.join(", ")})`
												: ""}
										</>
									) : (
										<span className="text-gray-400">No</span>
									)}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-3 px-5 py-3.5">
							<UserPlus className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
							<div className="min-w-0">
								<p className="text-sm font-medium text-gray-700">
									Extra Guests
								</p>
								<p className="text-sm text-gray-800 mt-0.5">
									{hasExtraGuests ? (
										<>
											{additionalGuestCount}{" "}
											{additionalGuestCount === 1 ? "guest" : "guests"}
											{additionalGuestList?.length
												? ` (${additionalGuestList.join(", ")})`
												: ""}
										</>
									) : (
										<span className="text-gray-400">No</span>
									)}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Submitted Documents */}
			<div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden mb-6">
				<SectionHeader icon={FileCheck} label="Submitted Documents" />

				{documents.length > 0 ? (
					<div className="flex flex-wrap gap-3 p-5">
						{documents.map((doc) => {
							const isImage = doc.mime_type?.startsWith("image/");
							return (
								<button
									key={doc.id}
									type="button"
									disabled={!doc.temp_file_url}
									onClick={() =>
										doc.temp_file_url &&
										showModal(
											<DocumentPreviewModal
												title={doc.title}
												url={doc.temp_file_url}
												mimeType={doc.mime_type}
											/>,
											{ maxWidth: "max-w-[760px]" },
										)
									}
									className="group w-32 sm:w-36 text-left rounded-xl border border-gray-100 overflow-hidden bg-gray-50 hover:border-gray-200 transition-colors disabled:cursor-default"
								>
									<div className="relative w-full aspect-4/3 bg-gray-100">
										{isImage && doc.temp_file_url ? (
											<Image
												src={doc.temp_file_url}
												alt={doc.title}
												fill
												className="object-cover"
												unoptimized
											/>
										) : (
											<div className="absolute inset-0 flex items-center justify-center">
												<FileCheck className="w-6 h-6 text-gray-300" />
											</div>
										)}
										{doc.temp_file_url && (
											<div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
												<Eye className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
											</div>
										)}
									</div>
									<p className="px-2.5 py-2 text-xs font-medium text-gray-700 truncate">
										{doc.title}
									</p>
								</button>
							);
						})}
					</div>
				) : (
					<div className="px-5 py-8 text-center text-sm text-gray-400">
						No documents submitted
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
				{/* Invoice Items */}
				<div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
					<SectionHeader
						icon={Receipt}
						label="Invoice Items"
						isOpen={isInvoiceOpen}
						onToggle={() => setIsInvoiceOpen((open) => !open)}
						trailing={
							invoiceItems?.length
								? moneyFormat(
										invoiceItems.reduce((sum, item) => sum + item.amount, 0),
									)
								: undefined
						}
					/>

					<div
						className={`grid transition-all duration-300 ease-in-out ${
							isInvoiceOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
						}`}
					>
						<div className="overflow-hidden">
							{invoiceItems && invoiceItems.length > 0 ? (
								<div className="divide-y divide-gray-50">
									{invoiceItems.map((item) => (
										<div
											key={item._id}
											className="flex items-center justify-between px-5 py-3.5"
										>
											<div className="flex-1 min-w-0">
												<p className="text-sm font-medium text-gray-800 truncate">
													{item.title}
												</p>
												<p className="text-xs text-gray-400">{item.type}</p>
											</div>
											<span className="text-sm font-bold text-gray-900 ml-4">
												{moneyFormat(item.amount)}
											</span>
										</div>
									))}
									{/* Total */}
									<div className="flex items-center justify-between px-5 py-4 bg-gray-50">
										<span className="text-sm font-bold text-gray-900">
											Total
										</span>
										<span className="text-base font-black text-brand">
											{moneyFormat(
												invoiceItems.reduce(
													(sum, item) => sum + item.amount,
													0,
												),
											)}
										</span>
									</div>
								</div>
							) : (
								<div className="px-5 py-8 text-center text-sm text-gray-400">
									No invoice items
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Payments */}
				<div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
					<SectionHeader
						icon={CreditCard}
						label="Payments"
						isOpen={isPaymentsOpen}
						onToggle={() => setIsPaymentsOpen((open) => !open)}
						trailing={
							payments?.length
								? moneyFormat(
										payments
											.filter((p) => p.status?.toLowerCase() === "paid")
											.reduce((sum, p) => sum + p.amount, 0),
									)
								: undefined
						}
					/>

					<div
						className={`grid transition-all duration-300 ease-in-out ${
							isPaymentsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
						}`}
					>
						<div className="overflow-hidden">
							{payments && payments.length > 0 ? (
								<div className="divide-y divide-gray-50">
									{payments.map((payment) => {
										const isPaid = payment.status?.toLowerCase() === "paid";
										return (
											<div
												key={payment._id}
												className="flex items-center justify-between px-5 py-3.5"
											>
												<div className="flex items-center gap-3">
													{isPaid ? (
														<CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
													) : (
														<Clock className="w-4 h-4 text-amber-500 shrink-0" />
													)}
													<div>
														<p className="text-sm font-medium text-gray-800">
															{isPaid ? "Paid" : payment.status || "Pending"}
															{payment.isSecurityDeposit && (
																<span className="ml-1.5 text-xs text-gray-400">
																	(Security Deposit)
																</span>
															)}
														</p>
														{payment.paidAt && (
															<p className="text-xs text-gray-400">
																{formatDate(payment.paidAt)}
															</p>
														)}
													</div>
												</div>
												<span
													className={`text-sm font-bold ${isPaid ? "text-green-600" : "text-gray-800"}`}
												>
													{moneyFormat(payment.amount)}
												</span>
											</div>
										);
									})}
									{/* Total paid */}
									<div className="flex items-center justify-between px-5 py-4 bg-gray-50">
										<span className="text-sm font-bold text-gray-900">
											Total Paid
										</span>
										<span className="text-base font-black text-green-600">
											{moneyFormat(
												payments
													.filter((p) => p.status?.toLowerCase() === "paid")
													.reduce((sum, p) => sum + p.amount, 0),
											)}
										</span>
									</div>
								</div>
							) : (
								<div className="px-5 py-8 text-center text-sm text-gray-400">
									No payments recorded
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
