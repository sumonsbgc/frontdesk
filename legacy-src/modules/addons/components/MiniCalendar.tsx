"use client";

import { useState } from "react";
import dayjs from "dayjs";

type Props = {
	minDate: string; // exclusive — first selectable date is minDate + 1
	unavailableDates: string[];
	selectedDate: string | null;
	onSelect: (date: string) => void;
};

export const MiniCalendar = ({
	minDate,
	unavailableDates,
	selectedDate,
	onSelect,
}: Props) => {
	const [viewMonth, setViewMonth] = useState(() =>
		dayjs(minDate).add(1, "month").startOf("month"),
	);

	const startOfMonth = viewMonth.startOf("month");
	const daysInMonth = viewMonth.daysInMonth();
	const startWeekday = startOfMonth.day(); // 0=Sun

	const prevMonth = () => setViewMonth((m) => m.subtract(1, "month"));
	const nextMonth = () => setViewMonth((m) => m.add(1, "month"));

	const isDisabled = (dateStr: string) => {
		if (dayjs(dateStr).isBefore(dayjs(minDate).add(1, "day"), "day")) return true;
		if (unavailableDates.includes(dateStr)) return true;
		// block dates after first unavailable from minDate
		for (let d = 1; d <= 42; d++) {
			const check = dayjs(minDate).add(d, "day").format("YYYY-MM-DD");
			if (unavailableDates.includes(check)) {
				if (dayjs(dateStr).isAfter(dayjs(check).subtract(1, "day"), "day")) return true;
				break;
			}
		}
		return false;
	};

	const days: (string | null)[] = [
		...Array(startWeekday).fill(null),
		...Array.from({ length: daysInMonth }, (_, i) =>
			viewMonth.date(i + 1).format("YYYY-MM-DD"),
		),
	];

	// pad to full rows
	while (days.length % 7 !== 0) days.push(null);

	return (
		<div className="select-none">
			{/* Month navigation */}
			<div className="flex items-center justify-between mb-3">
				<button
					type="button"
					onClick={prevMonth}
					className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-600">
						<path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
					</svg>
				</button>
				<span className="text-sm font-semibold text-gray-800">
					{viewMonth.format("MMMM YYYY")}
				</span>
				<button
					type="button"
					onClick={nextMonth}
					className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-600">
						<path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
					</svg>
				</button>
			</div>

			{/* Day labels */}
			<div className="grid grid-cols-7 mb-1">
				{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
					<div key={d} className="text-center text-xs text-gray-400 font-medium py-1">
						{d}
					</div>
				))}
			</div>

			{/* Date cells */}
			<div className="grid grid-cols-7 gap-y-1">
				{days.map((dateStr, idx) => {
					if (!dateStr) return <div key={idx} />;
					const disabled = isDisabled(dateStr);
					const isSelected = dateStr === selectedDate;
					const isToday = dateStr === dayjs().format("YYYY-MM-DD");

					return (
						<button
							key={dateStr}
							type="button"
							disabled={disabled}
							onClick={() => !disabled && onSelect(dateStr)}
							className={`
								h-8 w-8 mx-auto text-xs font-medium rounded-full transition-all
								${isSelected ? "bg-brand text-white" : ""}
								${!isSelected && !disabled ? "hover:bg-brand/10 text-gray-700" : ""}
								${disabled ? "text-gray-300 cursor-not-allowed" : "cursor-pointer"}
								${isToday && !isSelected ? "ring-1 ring-brand/40 text-brand" : ""}
							`}
						>
							{dayjs(dateStr).date()}
						</button>
					);
				})}
			</div>
		</div>
	);
};
