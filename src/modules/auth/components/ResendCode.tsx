"use client";
import { useActionState } from "react";
import { resendCode } from "../services/resendCode";
import { Spinner } from "@/modules/shared/components";

export const ResendCode = ({ label }: { label: string }) => {
	const [_, action, pending] = useActionState(resendCode, undefined);

	return (
		<form action={action} className="mt-2">
			<button
				type="submit"
				className="bg-none border-none text-base font-medium cursor-pointer hover:text-brand transition-all duration-1000"
			>
				{pending ? <Spinner color="var(--color-brand)" /> : label}
			</button>
		</form>
	);
};
