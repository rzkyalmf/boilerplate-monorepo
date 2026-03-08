"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { createQuestion } from "../action";

interface CreateButtonProps {
	examId: string;
}

export const CreateQuestionButton = ({ examId }: CreateButtonProps) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [state, formAction, pending] = useActionState(createQuestion, {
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
			<input name="examId" value={examId} type="hidden" />
			<Button size={"lg"} className="text-lg">
				{pending ? "Sedang membuat..." : "Buat Soal"}
			</Button>
		</form>
	);
};
