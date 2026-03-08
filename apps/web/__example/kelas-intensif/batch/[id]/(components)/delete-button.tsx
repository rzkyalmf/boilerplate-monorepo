"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { deleteBatch } from "../action";

interface CreateButtonProps {
	batchPremiumClassId: string;
}

export const DeleteBatchButton = ({
	batchPremiumClassId,
}: CreateButtonProps) => {
	const [_state, formAction, pending] = useActionState(deleteBatch, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input
				name="batchPremiumClassId"
				value={batchPremiumClassId}
				type="hidden"
			/>
			<Button disabled={pending} size={"sm"} variant={"outline"}>
				{pending ? "..." : "Hapus"}
			</Button>
		</form>
	);
};
