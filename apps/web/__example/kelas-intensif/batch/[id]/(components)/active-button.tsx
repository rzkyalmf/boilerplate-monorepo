"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { updateToggleActive } from "../action";

interface ActiveButtonProps {
	batchPremiumClassId: string;
	isActive: boolean;
}

export const ActiveButton = ({
	batchPremiumClassId,
	isActive,
}: ActiveButtonProps) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [_state, formAction, pending] = useActionState(updateToggleActive, {
		status: "",
		message: "",
	});

	const { handleSubmit } = useFormWithLoading();

	useEffect(() => {
		setLoading(pending);
	}, [pending, setLoading]);

	return (
		<form action={formAction} onSubmit={handleSubmit}>
			<input
				name="batchPremiumClassId"
				value={batchPremiumClassId}
				type="hidden"
			/>
			<Button
				variant={"outline"}
				size={"sm"}
				className={`w-full ${isActive ? "text-green-600" : "text-red-600"}`}
			>
				{pending ? "..." : isActive ? "Active" : "Tidak Aktif"}
			</Button>
		</form>
	);
};
