"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { RadioField } from "../common/RadioField";
import { InputField } from "../common/InputField";
import { AddItemButton } from "../common/AddItemButton";
import { RemoveItemButton } from "../common/RemoveItemButton";
import { FieldError } from "../common/FieldError";
import { RadioGroupTitle } from "../common/SectionTitle";
import { DEFAULT_GUEST } from "../../checkin.constants";
import type { Guest } from "../../checkin.types";

const getOrdinal = (n: number) => {
	const s = ["th", "st", "nd", "rd"];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

type Props = { flowState: CheckinFlowState };

export const GuestFields = ({ flowState }: Props) => {
	const { stepErrors, clearFieldError, form } = flowState;

	const values = form.state.values;
	const hasGuests = values.has_guests;
	const guestList: Guest[] = values.guest_list ?? [];

	const handleToggle = (value: boolean) => {
		clearFieldError("has_guests");
		form.setFieldValue("has_guests", value);
		if (value && guestList.length === 0) {
			form.setFieldValue("guest_list", [DEFAULT_GUEST]);
		}
		if (!value) {
			form.setFieldValue("guest_list", []);
		}
	};

	const addGuest = () => {
		form.setFieldValue("guest_list", [...guestList, DEFAULT_GUEST]);
	};

	const removeGuest = (idx: number) => {
		form.setFieldValue("guest_list", guestList.filter((_, i) => i !== idx));
	};

	const updateGuest = (idx: number, field: keyof Guest, value: string) => {
		const updated = guestList.map((g, i) =>
			i === idx ? { ...g, [field]: value } : g,
		);
		form.setFieldValue("guest_list", updated);
	};

	return (
		<div className="space-y-3">
			<RadioGroupTitle text="Do you have guests?" />
			<div className="flex items-center gap-6">
				<RadioField name="has_guests" label="Yes" checked={hasGuests === true} onChange={() => handleToggle(true)} />
				<RadioField name="has_guests" label="No" checked={hasGuests === false} onChange={() => handleToggle(false)} />
			</div>
			<FieldError messages={stepErrors["has_guests"]} />

			{hasGuests && guestList.map((guest, idx) => (
				<div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50 space-y-3">
					<div className="flex items-center justify-between">
						<h4 className="text-sm font-semibold text-gray-600">{getOrdinal(idx + 1)} Guest</h4>
						{idx > 0 && <RemoveItemButton onClick={() => removeGuest(idx)} />}
					</div>
					<InputField
						label="Full Name"
						required
						placeholder="Guest full name"
						value={guest.full_name}
						onChange={(e) => updateGuest(idx, "full_name", e.target.value)}
						errors={stepErrors[`guest_list[${idx}].full_name`]}
					/>
					<InputField
						label="Email"
						type="email"
						placeholder="guest@email.com"
						value={guest.email}
						onChange={(e) => updateGuest(idx, "email", e.target.value)}
						errors={stepErrors[`guest_list[${idx}].email`]}
					/>
				</div>
			))}

			{hasGuests && <AddItemButton label="Add Guest" onClick={addGuest} />}
		</div>
	);
};
