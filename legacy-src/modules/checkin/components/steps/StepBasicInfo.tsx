"use client";

import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { InputField } from "../common/InputField";
import { RadioField } from "../common/RadioField";
import { RadioGroupTitle } from "../common/SectionTitle";
import { FieldError } from "../common/FieldError";
import { VehicleFields } from "../fields/VehicleFields";
import { GuestFields } from "../fields/GuestFields";
import { PetFields } from "../fields/PetFields";

type Props = { flowState: CheckinFlowState };

export const StepBasicInfo = ({ flowState }: Props) => {
	const { stepErrors, clearFieldError, isAirbnb, form } = flowState;

	return (
		<div className="space-y-6">
			<div className="mb-6 pb-5 border-b border-gray-100">
				<h2 className="text-lg font-bold text-gray-900">Guest Information</h2>
				<p className="text-sm text-gray-500 mt-1">Tell us a bit about yourself and your stay</p>
			</div>

			<form.Field name="email">
				{(field) => (
					<InputField
						label="Email"
						type="email"
						required
						placeholder="your@email.com"
						value={field.state.value}
						onChange={(e) => { field.handleChange(e.target.value); clearFieldError("email"); }}
						errors={stepErrors["email"]}
					/>
				)}
			</form.Field>

			<form.Field name="phone">
				{(field) => (
					<InputField
						label="Phone Number"
						type="tel"
						required
						placeholder="+1 (555) 000-0000"
						value={field.state.value}
						onChange={(e) => { field.handleChange(e.target.value); clearFieldError("phone"); }}
						errors={stepErrors["phone"]}
					/>
				)}
			</form.Field>

			{!isAirbnb && (
				<>
					<VehicleFields flowState={flowState} />
					<GuestFields flowState={flowState} />
					<PetFields flowState={flowState} />

					<form.Field name="early_checkin">
						{(field) => (
							<div className="space-y-2">
								<RadioGroupTitle text="Would you like early check-in?" />
								<div className="flex items-center gap-6">
									<RadioField name="early_checkin" label="Yes" checked={field.state.value === true} onChange={() => { field.handleChange(true); clearFieldError("early_checkin"); }} />
									<RadioField name="early_checkin" label="No" checked={field.state.value === false} onChange={() => field.handleChange(false)} />
								</div>
								<FieldError messages={stepErrors["early_checkin"]} />
							</div>
						)}
					</form.Field>

					<form.Field name="late_checkout">
						{(field) => (
							<div className="space-y-2">
								<RadioGroupTitle text="Would you like late check-out?" />
								<div className="flex items-center gap-6">
									<RadioField name="late_checkout" label="Yes" checked={field.state.value === true} onChange={() => { field.handleChange(true); clearFieldError("late_checkout"); }} />
									<RadioField name="late_checkout" label="No" checked={field.state.value === false} onChange={() => field.handleChange(false)} />
								</div>
								<FieldError messages={stepErrors["late_checkout"]} />
							</div>
						)}
					</form.Field>
				</>
			)}
		</div>
	);
};
