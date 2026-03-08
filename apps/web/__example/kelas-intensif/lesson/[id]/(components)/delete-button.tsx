"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { deleteLesson } from "../action";

interface CreateButtonProps {
	lessonId: string;
}

export const DeleteLessonButton = ({ lessonId }: CreateButtonProps) => {
	const [_state, formAction, pending] = useActionState(deleteLesson, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input name="lessonId" value={lessonId} type="hidden" />
			<Button disabled={pending} size={"sm"} variant={"outline"}>
				{pending ? "..." : "Hapus"}
			</Button>
		</form>
	);
};
