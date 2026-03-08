"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { deleteQuestion } from "../action";

interface CreateButtonProps {
	questionId: string;
}

export const DeleteQuestionButton = ({ questionId }: CreateButtonProps) => {
	const [_state, formAction, pending] = useActionState(deleteQuestion, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input name="questionId" value={questionId} type="hidden" />
			<Button disabled={pending} size={"sm"} variant={"outline"}>
				{pending ? "..." : "Hapus"}
			</Button>
		</form>
	);
};
