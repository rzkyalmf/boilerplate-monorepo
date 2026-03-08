"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { updateOnBanned } from "../action";

interface BannedButtonProps {
	premiumClassAccessId: string;
	onBanned: boolean;
}

export const BannedButton = ({
	premiumClassAccessId,
	onBanned,
}: BannedButtonProps) => {
	const [_state, formAction, pending] = useActionState(updateOnBanned, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input
				name="premiumClassAccessId"
				value={premiumClassAccessId}
				type="hidden"
			/>
			<Button
				variant={"outline"}
				size={"sm"}
				className={`w-full ${onBanned ? "text-red-600" : "text-green-600"}`}
			>
				{pending ? "..." : onBanned ? "Unbanned" : "Banned"}
			</Button>
		</form>
	);
};
