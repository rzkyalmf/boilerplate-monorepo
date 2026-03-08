"use client";

import { useSetAtom } from "jotai";
import { useActionState, useEffect } from "react";

import { useFormWithLoading } from "@/components/hooks/use-form-with-loading";
import { Button } from "@/components/ui/button";
import { globalLoadingAtom } from "@/context/atom";

import { createPremiumClass } from "../action";

export const CreatePremiumClassButton = () => {
	const setLoading = useSetAtom(globalLoadingAtom);

	const [state, formAction, pending] = useActionState(createPremiumClass, {
		status: "",
		message: "",
	});

	const { handleSubmit } = useFormWithLoading();

	useEffect(() => {
		if (state.status === "error" || state.status === "success") {
			setLoading(false);
		}
	}, [state, setLoading]);

	return (
		<form action={formAction} onSubmit={handleSubmit}>
			<Button size={"lg"} className="text-lg">
				{pending ? "Sedang membuat..." : "Tambah Kelas"}
			</Button>

			{state.status === "error" && (
				<p className="text-red-500 text-sm mt-2">{state.message}</p>
			)}

			{state.status === "success" && (
				<p className="text-green-500 text-sm mt-2">{state.message}</p>
			)}
		</form>
	);
};
