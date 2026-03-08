import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { useEffect, useMemo, useState } from "react";
import type { QuestionListItem } from "../../api/queries";

type ChoiceState = {
	key: string;
	id: string;
	text: string;
	isCorrect: boolean;
};

type QuestionFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: QuestionListItem | null;
	onSubmit: (payload: { text: string; choices: ChoiceState[] }) => void;
	isSubmitting?: boolean;
};

const emptyChoices = (): ChoiceState[] =>
	Array.from({ length: 4 }).map((_, index) => ({
		key: `choice-${index}`,
		id: "",
		text: "",
		isCorrect: false,
	}));

export function QuestionFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: QuestionFormDialogProps) {
	const [text, setText] = useState("");
	const [choices, setChoices] = useState<ChoiceState[]>(emptyChoices);

	const initialChoices = useMemo(() => {
		if (initialData && "choices" in initialData) {
			return initialData.choices.map((choice, index) => ({
				key: choice.id || `choice-${index}`,
				id: choice.id,
				text: choice.text,
				isCorrect: choice.isCorrect,
			}));
		}
		return emptyChoices();
	}, [initialData]);

	useEffect(() => {
		if (!open) return;
		setText(initialData?.text ?? "");
		setChoices(initialChoices);
	}, [open, initialData, initialChoices]);

	const updateChoice = (index: number, updates: Partial<ChoiceState>) => {
		setChoices((prev) =>
			prev.map((choice, idx) =>
				idx === index ? { ...choice, ...updates } : choice,
			),
		);
	};

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({ text, choices });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[520px]">
				<DialogHeader>
					<DialogTitle className="text-center text-xl">
						Edit Pertanyaan
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="question-text">Teks Pertanyaan</Label>
						<Input
							id="question-text"
							value={text}
							onChange={(event) => setText(event.target.value)}
							placeholder="Masukkan soal..."
							required
						/>
					</div>

					<div className="space-y-3">
						<Label>Pilihan Jawaban</Label>
						{choices.map((choice, index) => (
							<div key={choice.key} className="flex items-center gap-3">
								<span className="text-sm font-medium text-gray-600">
									{String.fromCharCode(65 + index)}.
								</span>
								<Input
									className="flex-1"
									value={choice.text}
									onChange={(event) =>
										updateChoice(index, { text: event.target.value })
									}
									placeholder="Isi pilihan jawaban"
									required
								/>
								<div className="flex items-center gap-2">
									<input
										type="checkbox"
										className="h-4 w-4 accent-emerald-600"
										checked={choice.isCorrect}
										onChange={(event) =>
											updateChoice(index, { isCorrect: event.target.checked })
										}
									/>
									<span className="text-sm text-gray-500">Benar</span>
								</div>
							</div>
						))}
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !text}
						isLoading={isSubmitting}
					>
						Simpan Perubahan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
