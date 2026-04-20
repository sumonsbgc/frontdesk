"use client";

import { useActionState } from "react";

import { ValidationError } from "@/modules/shared/components";
import { Submit } from "./Submit";
import { verifyCode } from "../services/verifyCode";

export const VerifyForm = () => {
	const [state, action, pending] = useActionState(verifyCode, undefined);

	return (
		<form action={action} className="mx-auto">
			<div className="mb-6">
				<input
					type="text"
					name="code"
					placeholder="Enter Code"
					className="border border-[#cdcdcd] rounded-6xl px-4 py-4 block w-full outline-none"
					autoComplete="off"
				/>
				{state?.errors?.code && <ValidationError message={state.errors.code} />}
			</div>

			<div>
				<Submit value="Verify Code" isLoading={pending} />
			</div>
		</form>
	);
};
