"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { createChapter } from "../action";

interface CreateButtonProps {
	premiumClassId: string;
}

export const CreateChapterButton = ({ premiumClassId }: CreateButtonProps) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [state, formAction, pending] = useActionState(createChapter, {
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
			<input name="premiumClassId" value={premiumClassId} type="hidden" />
			<Button size={"lg"} className="text-lg">
				{pending ? "Sedang membuat..." : "Tambah Chapter"}
			</Button>
		</form>
	);
};
