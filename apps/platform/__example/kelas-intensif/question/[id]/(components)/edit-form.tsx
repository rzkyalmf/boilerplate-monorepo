"use client";

import { useAtom } from "jotai";
import { useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { openEditQuestionAtom, questionDetailAtom } from "@/context/atom";

import { updateQuestion } from "../action";

export const QuestionEditForm = () => {
	const [open, setOpen] = useAtom(openEditQuestionAtom);
	const [questionDetail] = useAtom(questionDetailAtom);
	const [isPending, startTransition] = useTransition();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!open) {
			setErrorMessage(null);
		}
	}, [open]);

	const handleSubmit = (formData: FormData) => {
		setErrorMessage(null);

		startTransition(async () => {
			const result = await updateQuestion(formData);

			if (result.status === "error") {
				setErrorMessage(result.message);
				return;
			}

			setOpen(false);
		});
	};

	if (!questionDetail) return null;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle className="text-center text-xl">
						Edit Pertanyaan
					</DialogTitle>
				</DialogHeader>

				<form action={handleSubmit}>
					<input type="hidden" name="questionId" value={questionDetail.id} />

					<div className="space-y-4">
						<div className="space-y-1">
							<Label htmlFor="text">Teks Pertanyaan</Label>
							<Input
								name="text"
								defaultValue={questionDetail.text}
								placeholder="Masukkan soal..."
							/>
						</div>

						<div className="space-y-2">
							<Label>Pilihan Jawaban</Label>
							{questionDetail.choices.map((choice, index) => (
								<div key={choice.id} className="flex items-center gap-3">
									<Label>{String.fromCharCode(65 + index)}.</Label>

									<input
										type="hidden"
										name={`choice-${index.toString()}-id`}
										value={choice.id}
									/>
									<Input
										className="flex-1"
										name={`choice-${index.toString()}-text`}
										defaultValue={choice.text}
									/>
									<div className="flex items-center space-x-2">
										<Checkbox
											name={`choice-${index.toString()}-isCorrect`}
											defaultChecked={choice.isCorrect}
										/>
										<span className="text-sm">Benar</span>
									</div>
								</div>
							))}
						</div>
					</div>

					{errorMessage && (
						<p className="text-sm text-red-500 mt-2">{errorMessage}</p>
					)}

					<Button
						type="submit"
						className="w-full mt-6"
						disabled={isPending}
						isLoading={isPending}
					>
						Simpan Perubahan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};
