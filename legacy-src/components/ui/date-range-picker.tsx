"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { Calendar } from "./calendar";
import { cn } from "@/lib/utils";

export type { DateRange };

interface DateRangePickerProps {
	/** Fixed start date (checkout date + 1 day). Not editable by user. */
	from: Date;
	/** Currently selected end date */
	to?: Date;
	/** Dates the user cannot select */
	disabled?: { before?: Date } | Date[];
	/** Called when user picks a new end date */
	onSelect: (date: Date) => void;
	className?: string;
}

export function DateRangePicker({
	from,
	to,
	disabled,
	onSelect,
	className,
}: DateRangePickerProps) {
	const [open, setOpen] = React.useState(false);

	const disabledMatcher = React.useMemo(() => {
		const matchers: Parameters<typeof Calendar>[0]["disabled"] = [{ before: from }];
		if (Array.isArray(disabled)) {
			return [...matchers, ...disabled];
		}
		return matchers;
	}, [from, disabled]);

	const label = to
		? `${format(from, "MMM d")} – ${format(to, "MMM d, yyyy")}`
		: `From ${format(from, "MMM d, yyyy")}`;

	return (
		<PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
			{/* Trigger */}
			<PopoverPrimitive.Trigger asChild>
				<button
					type="button"
					className={cn(
						"inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm",
						"hover:border-brand/40 hover:bg-gray-50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
						!to && "text-gray-400",
						className,
					)}
				>
					{/* Calendar icon */}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-brand shrink-0">
						<path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
					</svg>
					<span>{label}</span>
					{/* Chevron */}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={cn("w-4 h-4 text-gray-400 ml-auto transition-transform", open && "rotate-180")}>
						<path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
					</svg>
				</button>
			</PopoverPrimitive.Trigger>

			{/* Popover content */}
			<PopoverPrimitive.Portal>
				<PopoverPrimitive.Content
					align="start"
					sideOffset={8}
					className={cn(
						"z-50 rounded-2xl border border-gray-100 bg-white p-0 shadow-[0_8px_30px_rgba(0,0,0,0.12)]",
						"data-[state=open]:animate-in data-[state=closed]:animate-out",
						"data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
						"data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
						"data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
					)}
				>
					{/* Month header */}
					<div className="border-b border-gray-100 px-4 py-3">
						<p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
							Select checkout date
						</p>
					</div>

					<Calendar
						mode="range"
						numberOfMonths={2}
						selected={{ from, to }}
						onSelect={(range) => {
							const picked = range?.to;
							if (picked && picked > from) {
								onSelect(picked);
								setOpen(false);
							}
						}}
						disabled={disabledMatcher}
						defaultMonth={from}
						className="p-4"
					/>

					{/* Footer hint */}
					<div className="border-t border-gray-100 px-4 py-3 flex items-center gap-2">
						<span className="inline-block w-3 h-3 rounded-full bg-brand" />
						<p className="text-xs text-gray-400">
							<span className="font-medium text-gray-600">{format(from, "MMM d")}</span>
							{" "}is your current checkout — pick a new end date
						</p>
					</div>
				</PopoverPrimitive.Content>
			</PopoverPrimitive.Portal>
		</PopoverPrimitive.Root>
	);
}
