"use client";

import * as React from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { cn } from "@/lib/utils";

export type { DateRange };

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			className={cn("p-3", className)}
			classNames={{
				months: "flex flex-col sm:flex-row gap-4",
				month: "space-y-3",
				month_caption: "flex justify-center pt-1 relative items-center mb-1",
				caption_label: "text-sm font-semibold text-gray-800",
				nav: "space-x-1 flex items-center absolute inset-x-1 top-0 justify-between",
				button_previous: cn(
					"h-7 w-7 bg-transparent p-0 rounded-full",
					"hover:bg-gray-100 flex items-center justify-center transition-colors",
					"text-gray-500 hover:text-gray-800",
				),
				button_next: cn(
					"h-7 w-7 bg-transparent p-0 rounded-full",
					"hover:bg-gray-100 flex items-center justify-center transition-colors",
					"text-gray-500 hover:text-gray-800",
				),
				month_grid: "w-full border-collapse space-y-1",
				weekdays: "flex",
				weekday: "text-gray-400 rounded-md w-9 font-medium text-[0.8rem] text-center",
				weeks: "w-full mt-2",
				week: "flex w-full mt-1",
				day: cn(
					"relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
					"[&:has([aria-selected])]:bg-brand/10",
					"[&:has([aria-selected].day-range-end)]:rounded-r-full",
					"[&:has([aria-selected].day-range-start)]:rounded-l-full",
					"[&:has([aria-selected].day-outside)]:bg-brand/5",
					"first:[&:has([aria-selected])]:rounded-l-full",
					"last:[&:has([aria-selected])]:rounded-r-full",
				),
				day_button: cn(
					"h-9 w-9 p-0 font-normal rounded-full",
					"aria-selected:opacity-100",
					"hover:bg-gray-100 transition-colors focus:outline-none",
					"text-gray-700",
				),
				range_start: "day-range-start",
				range_end: "day-range-end",
				selected: cn(
					"[&>button]:bg-brand [&>button]:text-white [&>button]:hover:bg-brand [&>button]:hover:opacity-90 [&>button]:focus:bg-brand",
				),
				today: "[&>button]:font-bold [&>button]:ring-1 [&>button]:ring-brand/30 [&>button]:text-brand",
				outside: cn(
					"day-outside [&>button]:text-gray-300 [&>button]:pointer-events-none",
					"[&:has([aria-selected])>[button]]:text-gray-300/50",
				),
				disabled: "[&>button]:text-gray-300 [&>button]:pointer-events-none",
				range_middle: cn(
					"[&>button]:rounded-none [&>button]:bg-transparent [&>button]:text-gray-800",
					"[&>button]:hover:bg-transparent",
				),
				hidden: "invisible",
				...classNames,
			}}
			{...props}
		/>
	);
}

Calendar.displayName = "Calendar";

export { Calendar };
