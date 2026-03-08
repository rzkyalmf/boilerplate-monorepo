"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { createManualInstallmentPayment } from "../action";

interface ManualInstallmentButtonProps {
	transactionPremiumClassId: string;
	disabled?: boolean;
}

export const ManualInstallmentButton = ({
	transactionPremiumClassId,
	disabled,
}: ManualInstallmentButtonProps) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [_state, formAction, pending] = useActionState(
		createManualInstallmentPayment,
		{
			status: "",
			message: "",
		},
	);

	const { handleSubmit } = useFormWithLoading();

	useEffect(() => {
		setLoading(pending);
	}, [pending, setLoading]);

	return (
		<form action={formAction} onSubmit={handleSubmit} className="inline">
			<input
				name="transactionPremiumClassId"
				value={transactionPremiumClassId}
				type="hidden"
			/>
			<Button
				variant={"outline"}
				size={"sm"}
				className="text-blue-600 disabled:text-gray-400"
				disabled={disabled ?? pending}
			>
				{pending ? "..." : "+ Cicilan"}
			</Button>
		</form>
	);
};
