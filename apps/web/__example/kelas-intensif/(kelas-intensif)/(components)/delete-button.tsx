"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { deletePremiumClass } from "../action";

interface DeleteButtonProps {
	premiumClassId: string;
}

export const DeletePremiumClassButton = ({
	premiumClassId,
}: DeleteButtonProps) => {
	const [_state, formAction, pending] = useActionState(deletePremiumClass, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input name="premiumClassId" value={premiumClassId} type="hidden" />
			<Button disabled={pending} size={"sm"} variant={"outline"}>
				{pending ? "..." : "Hapus"}
			</Button>
		</form>
	);
};
