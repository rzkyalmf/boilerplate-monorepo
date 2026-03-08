"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { createLesson } from "../action";

interface CreateButtonProps {
	chapterId: string;
}

export const CreateLessonButton = ({ chapterId }: CreateButtonProps) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [state, formAction, pending] = useActionState(createLesson, {
		status: "",
		message: "",
	});

	const { handleSubmit } = useFormWithLoading();

	useEffect(() => {
		if (state?.status === "error" || state?.status === "success") {
			setLoading(false);
		}
	}, [state, setLoading]);

	return (
		<form action={formAction} onSubmit={handleSubmit}>
			<input name="chapterId" value={chapterId} type="hidden" />
			<Button size={"lg"} className="text-lg">
				{pending ? "Sedang membuat..." : "Tambah Pelajaran"}
			</Button>
		</form>
	);
};
