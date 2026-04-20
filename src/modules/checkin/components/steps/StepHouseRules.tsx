"use client";

import { useMemo } from "react";
import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { CheckboxField } from "../common/CheckboxField";
import { FieldError } from "../common/FieldError";
import { SectionTitle, SectionParagraph, Divider } from "../common/SectionTitle";
import { ESignature } from "../fields/ESignature";
import { HOUSE_RULES, ADDITIONAL_RULES, RENTAL_AGREEMENT } from "../../checkin.constants";

type Props = { flowState: CheckinFlowState };

export const StepHouseRules = ({ flowState }: Props) => {
	const { stepErrors, clearFieldError, form } = flowState;
	const values = form.state.values;

	const allChecked = useMemo(() => {
		return HOUSE_RULES.every((rule, idx) => {
			const ruleEntry = values.house_rules[idx];
			return ruleEntry ? ruleEntry[rule.name] === true : false;
		});
	}, [values.house_rules]);

	const toggleAllRules = (checked: boolean) => {
		form.setFieldValue("house_rules", HOUSE_RULES.map((r) => ({ [r.name]: checked })));
		form.setFieldValue("all_basic_rules", checked);
		form.setFieldValue("all_rule_terms", checked);
		form.setFieldValue("usage_agreement", checked);
		form.setFieldValue("agreement_copy", checked);
		clearFieldError("all_basic_rules");
		clearFieldError("all_rule_terms");
		clearFieldError("usage_agreement");
	};

	const toggleRule = (idx: number, checked: boolean) => {
		const updated = [...values.house_rules];
		updated[idx] = { [HOUSE_RULES[idx].name]: checked };
		const allNowChecked = updated.every((r) => Object.values(r)[0] === true);
		form.setFieldValue("house_rules", updated);
		form.setFieldValue("all_basic_rules", allNowChecked);
		clearFieldError("all_basic_rules");
	};

	return (
		<div className="space-y-1">
			<SectionTitle title="House Rules" className="mt-0!" />
			<SectionParagraph text="When entering the space, you agree to abide by all building, platform, management and local rules." />

			<SectionTitle title="Basic Rules" />

			<div className="py-2">
				<CheckboxField
					label={<span className="text-brand font-bold text-base">Check All the Basic Rules</span>}
					checked={allChecked}
					onChange={toggleAllRules}
				/>
			</div>

			<Divider />

			<div className="space-y-3">
				{HOUSE_RULES.map((rule, idx) => (
					<CheckboxField
						key={rule.name}
						label={rule.label}
						checked={!!values.house_rules[idx]?.[rule.name]}
						onChange={(checked) => toggleRule(idx, checked)}
					/>
				))}
				<FieldError messages={stepErrors["all_basic_rules"]} />
			</div>

			<SectionTitle title="Additional Rules" />
			<div className="space-y-2">
				{ADDITIONAL_RULES.map((text, i) => (
					<div key={i} className="flex items-start gap-2 text-sm text-gray-600">
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4 mt-0.5 shrink-0 text-green-500">
							<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
						</svg>
						{text}
					</div>
				))}
			</div>

			<SectionTitle title="Rental Agreement" />
			<div className="border border-gray-200 rounded-xl overflow-hidden">
				<div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
					<p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Please read carefully</p>
				</div>
				<div className="h-48 overflow-y-auto px-4 py-3">
					<pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">{RENTAL_AGREEMENT}</pre>
				</div>
			</div>

			<div className="pt-4">
				<ESignature flowState={flowState} />
			</div>

			<Divider />

			<div className="space-y-3">
				<form.Field name="all_rule_terms">
					{(field) => (
						<>
							<CheckboxField label="I agree to the above house rules and terms." checked={!!field.state.value} onChange={(checked) => { field.handleChange(checked); clearFieldError("all_rule_terms"); }} />
							<FieldError messages={stepErrors["all_rule_terms"]} />
						</>
					)}
				</form.Field>

				<form.Field name="usage_agreement">
					{(field) => (
						<>
							<CheckboxField label="I agree to the usage agreement." checked={!!field.state.value} onChange={(checked) => { field.handleChange(checked); clearFieldError("usage_agreement"); }} />
							<FieldError messages={stepErrors["usage_agreement"]} />
						</>
					)}
				</form.Field>

				<form.Field name="agreement_copy">
					{(field) => (
						<CheckboxField label="Email me a copy of this agreement" checked={!!field.state.value} onChange={(checked) => field.handleChange(checked)} />
					)}
				</form.Field>
			</div>
		</div>
	);
};
