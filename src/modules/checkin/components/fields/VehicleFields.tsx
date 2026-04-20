"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { RadioField } from "../common/RadioField";
import { InputField } from "../common/InputField";
import { AddItemButton } from "../common/AddItemButton";
import { RemoveItemButton } from "../common/RemoveItemButton";
import { FieldError } from "../common/FieldError";
import { RadioGroupTitle } from "../common/SectionTitle";
import { DEFAULT_VEHICLE, VEHICLE_PLATFORMS } from "../../checkin.constants";
import type { Vehicle } from "../../checkin.types";

const getOrdinal = (n: number) => {
	const s = ["th", "st", "nd", "rd"];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

type Props = { flowState: CheckinFlowState };

export const VehicleFields = ({ flowState }: Props) => {
	const { stepErrors, clearFieldError, form } = flowState;

	const values = form.state.values;
	const city = values.city?.toLowerCase().trim();
	const isVehicleCity = VEHICLE_PLATFORMS.has(city);
	const hasVehicles = values.has_vehicles;
	const vehicleList: Vehicle[] = values.vehicle_list ?? [];

	if (!isVehicleCity) return null;

	const handleToggle = (value: boolean) => {
		clearFieldError("has_vehicles");
		form.setFieldValue("has_vehicles", value);
		if (value && vehicleList.length === 0) {
			form.setFieldValue("vehicle_list", [DEFAULT_VEHICLE]);
		}
		if (!value) {
			form.setFieldValue("vehicle_list", []);
		}
	};

	const addVehicle = () => {
		form.setFieldValue("vehicle_list", [...vehicleList, DEFAULT_VEHICLE]);
	};

	const removeVehicle = (idx: number) => {
		form.setFieldValue("vehicle_list", vehicleList.filter((_, i) => i !== idx));
	};

	const updateVehicle = (idx: number, field: keyof Vehicle, value: string) => {
		const updated = vehicleList.map((v, i) =>
			i === idx ? { ...v, [field]: value } : v,
		);
		form.setFieldValue("vehicle_list", updated);
	};

	return (
		<div className="space-y-3">
			<RadioGroupTitle text="Are you bringing your own car?" />
			<div className="flex items-center gap-6">
				<RadioField name="has_vehicles" label="Yes" checked={hasVehicles === true} onChange={() => handleToggle(true)} />
				<RadioField name="has_vehicles" label="No" checked={hasVehicles === false} onChange={() => handleToggle(false)} />
			</div>

			<div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-700 w-fit">
				<svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
					<path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
				</svg>
				Unregistered cars will be towed at the owner&apos;s expense.
			</div>

			<FieldError messages={stepErrors["has_vehicles"]} />

			{hasVehicles && vehicleList.map((vehicle, idx) => (
				<div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50 space-y-3">
					<div className="flex items-center justify-between">
						<h4 className="text-sm font-semibold text-gray-600">{getOrdinal(idx + 1)} Vehicle</h4>
						{idx > 0 && <RemoveItemButton onClick={() => removeVehicle(idx)} />}
					</div>
					<InputField
						label="Vehicle Plate Number"
						required
						placeholder="e.g. ABC-1234"
						value={vehicle.vehicle_number}
						onChange={(e) => updateVehicle(idx, "vehicle_number", e.target.value)}
						errors={stepErrors[`vehicle_list[${idx}].vehicle_number`]}
					/>
					<InputField
						label="Vehicle Type"
						placeholder="e.g. Sedan, SUV"
						value={vehicle.vehicle_type}
						onChange={(e) => updateVehicle(idx, "vehicle_type", e.target.value)}
						errors={stepErrors[`vehicle_list[${idx}].vehicle_type`]}
					/>
				</div>
			))}

			{hasVehicles && <AddItemButton label="Add Vehicle" onClick={addVehicle} />}
		</div>
	);
};
