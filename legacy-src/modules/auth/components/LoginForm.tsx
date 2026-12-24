"use client";

import { useActionState } from "react";

import { ValidationError } from "@/modules/shared/components";
import { Submit } from "./Submit";
import { getCode } from "../services/getCode";

export const LoginForm = () => {
	const [state, action, pending] = useActionState(getCode, undefined);

	return (
		<form action={action} className="mx-auto">
			<div className="mb-6">
				<input
					type="text"
					name="login_code"
					placeholder="Enter Email or Confirmation Code"
					className="border border-[#cdcdcd] rounded-6xl px-4 py-4 block w-full outline-none"
					autoComplete="off"
				/>
				{state?.errors?.login_code && (
					<ValidationError message={state.errors.login_code} />
				)}
			</div>
			<div>
				<Submit value="Get Verification Code" isLoading={pending} />
			</div>
		</form>
	);
};
