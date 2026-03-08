"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { deleteChapter } from "../action";

interface CreateButtonProps {
	chapterId: string;
}

export const DeleteChapterButton = ({ chapterId }: CreateButtonProps) => {
	const [_state, formAction, pending] = useActionState(deleteChapter, {
		status: "",
		message: "",
	});

	return (
		<form action={formAction}>
			<input name="chapterId" value={chapterId} type="hidden" />
			<Button disabled={pending} size={"sm"} variant={"outline"}>
				{pending ? "..." : "Hapus"}
			</Button>
		</form>
	);
};
