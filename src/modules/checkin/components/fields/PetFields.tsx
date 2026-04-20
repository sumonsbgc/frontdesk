"use client";

import { useState } from "react";
import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { RadioField } from "../common/RadioField";
import { SelectField } from "../common/SelectField";
import { AddItemButton } from "../common/AddItemButton";
import { RemoveItemButton } from "../common/RemoveItemButton";
import { FieldError } from "../common/FieldError";
import { RadioGroupTitle } from "../common/SectionTitle";
import { DEFAULT_PET } from "../../checkin.constants";
import type { Pet } from "../../checkin.types";

const getOrdinal = (n: number) => {
	const s = ["th", "st", "nd", "rd"];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

type Props = { flowState: CheckinFlowState };

export const PetFields = ({ flowState }: Props) => {
	const { stepErrors, clearFieldError, petOptions, form } = flowState;
	const [showTooltip, setShowTooltip] = useState(false);

	const values = form.state.values;
	const hasPets = values.has_pets;
	const petList: Pet[] = values.pet_list ?? [];

	const uniquePetTypes = new Set(petList.map((p) => p.pet_type).filter(Boolean));
	const hasEmptyPetType = petList.some((p) => !p.pet_type);
	const disableAdd = uniquePetTypes.size >= 2 || hasEmptyPetType;

	const handleToggle = (value: boolean) => {
		clearFieldError("has_pets");
		form.setFieldValue("has_pets", value);
		if (value && petList.length === 0) {
			form.setFieldValue("pet_list", [DEFAULT_PET]);
		}
		if (!value) {
			form.setFieldValue("pet_list", []);
		}
	};

	const addPet = () => {
		form.setFieldValue("pet_list", [...petList, DEFAULT_PET]);
	};

	const removePet = (idx: number) => {
		form.setFieldValue("pet_list", petList.filter((_, i) => i !== idx));
	};

	const updatePetType = (idx: number, value: string) => {
		const updated = petList.map((p, i) => (i === idx ? { ...p, pet_type: value } : p));
		form.setFieldValue("pet_list", updated);
	};

	return (
		<div className="space-y-3">
			<div className="flex items-center gap-2 relative">
				<RadioGroupTitle text="Do you have pets?" />
				<button
					type="button"
					onClick={() => setShowTooltip((v) => !v)}
					className="-mt-3 text-gray-400 hover:text-gray-600 transition-colors"
					aria-label="Pet policy info"
				>
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
						<path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
					</svg>
				</button>
				{showTooltip && (
					<div className="absolute left-0 top-7 z-10 w-72 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg">
						A maximum of two pets is permitted, with a combined weight limit of 30 pounds. Cats and pitbulls are not allowed.
						<button type="button" onClick={() => setShowTooltip(false)} className="block mt-1 text-gray-300 underline">Close</button>
					</div>
				)}
			</div>

			<div className="flex items-center gap-6">
				<RadioField name="has_pets" label="Yes" checked={hasPets === true} onChange={() => handleToggle(true)} />
				<RadioField name="has_pets" label="No" checked={hasPets === false} onChange={() => handleToggle(false)} />
			</div>
			<FieldError messages={stepErrors["has_pets"]} />

			{hasPets && petList.map((pet, idx) => (
				<div key={idx} className="flex items-end gap-3">
					<div className="flex-1">
						<SelectField
							label={`${getOrdinal(idx + 1)} Pet`}
							options={petOptions}
							value={pet.pet_type}
							onChange={(v) => updatePetType(idx, v)}
							placeholder="Choose a pet type"
							errors={stepErrors[`pet_list[${idx}].pet_type`]}
						/>
					</div>
					{idx > 0 && <RemoveItemButton onClick={() => removePet(idx)} />}
				</div>
			))}

			{hasPets && <AddItemButton label="Add Pet" onClick={addPet} disabled={disableAdd} />}
		</div>
	);
};
