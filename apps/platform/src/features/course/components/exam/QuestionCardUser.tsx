import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader } from "@ithbi/ui/card";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useSubmitExam } from "@/features/course/api/mutations";
import type { ExamQuestion } from "@/features/course/api/queries";

interface QuestionCardUserProps {
	questions: ExamQuestion[];
	examId: string;
	classSlug: string;
	chapterSlug: string;
}

export const QuestionCardUser = ({
	questions,
	examId,
	classSlug,
	chapterSlug,
}: QuestionCardUserProps) => {
	const navigate = useNavigate();
	const { mutateAsync: submitExam, isPending } = useSubmitExam();
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [currentIndex, setCurrentIndex] = useState(0);
	const [error, setError] = useState<string | null>(null);

	const currentQuestion = questions[currentIndex];
	const totalQuestions = questions.length;
	const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

	const currentChoices =
		currentQuestion && "choices" in currentQuestion
			? currentQuestion.choices
			: [];

	useEffect(() => {
		const saved = localStorage.getItem(`exam-${examId}-answers`);
		if (!saved) return;
		try {
			const parsed = JSON.parse(saved) as Record<string, string>;
			setAnswers(parsed);
		} catch {
			localStorage.removeItem(`exam-${examId}-answers`);
		}
	}, [examId]);

	useEffect(() => {
		localStorage.setItem(`exam-${examId}-answers`, JSON.stringify(answers));
	}, [answers, examId]);

	const handleChoiceSelect = (questionId: string, choiceId: string) => {
		setAnswers((prev) => ({
			...prev,
			[questionId]: choiceId,
		}));
	};

	const handleSubmit = async () => {
		setError(null);

		const unanswered = questions.filter((q) => !answers[q.id]);
		if (unanswered.length > 0) {
			const message = `Masih ada ${String(
				unanswered.length,
			)} soal yang belum dijawab`;
			setError(message);
			toast.error(message);
			return;
		}

		const confirmed = window.confirm(
			"Apakah Anda yakin ingin mengirim jawaban? Jawaban tidak dapat diubah setelah dikirim.",
		);

		if (!confirmed) return;

		const payload = Object.entries(answers).map(([questionId, choiceId]) => ({
			questionId,
			choiceId,
		}));

		await submitExam({ examId, answers: payload });
		localStorage.removeItem(`exam-${examId}-answers`);
		navigate({
			to: "/exam/$classSlug/$chapterSlug",
			params: { classSlug, chapterSlug },
		});
	};

	if (!currentQuestion) {
		return (
			<div className="text-center text-gray-500">
				Tidak ada pertanyaan tersedia saat ini.
			</div>
		);
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				void handleSubmit();
			}}
			className="space-y-4"
		>
			<Card className="w-full max-w-xl mx-auto">
				<CardHeader>
					<div className="flex items-start gap-2 text-gray-600">
						<span>{currentIndex + 1}.</span>
						<span>{currentQuestion.text}</span>
					</div>
				</CardHeader>

				<CardContent className="space-y-3 text-sm text-gray-700">
					{currentChoices.slice(0, 4).map((choice, index) => {
						const letter = String.fromCharCode(65 + index);
						return (
							<label
								key={choice.id}
								className="flex items-center gap-3 rounded-md border px-3 py-2 cursor-pointer hover:bg-gray-50"
							>
								<input
									type="radio"
									name={`question-${currentQuestion.id}`}
									value={choice.id}
									checked={answers[currentQuestion.id] === choice.id}
									onChange={() =>
										handleChoiceSelect(currentQuestion.id, choice.id)
									}
								/>
								<span className="font-medium">{letter}.</span>
								<span className="flex-1">{choice.text}</span>
							</label>
						);
					})}
				</CardContent>

				<CardContent className="flex items-center justify-between">
					<Button
						variant="outline"
						type="button"
						onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
						disabled={currentIndex === 0}
					>
						Sebelumnya
					</Button>
					<p className="text-sm text-gray-400">
						{currentIndex + 1} dari {totalQuestions}
					</p>
					<Button
						variant="outline"
						type="button"
						onClick={() =>
							setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1))
						}
						disabled={currentIndex === totalQuestions - 1}
					>
						Selanjutnya
					</Button>
				</CardContent>
			</Card>

			{error && (
				<div className="w-full max-w-xl mx-auto rounded-md border border-red-200 bg-red-50 p-3">
					<p className="text-sm text-red-600">{error}</p>
				</div>
			)}

			<div className="w-full max-w-xl mx-auto">
				<div className="mb-2 flex justify-between text-xs text-gray-500">
					<span>Progres Jawaban</span>
					<span>
						{answeredCount} dari {totalQuestions}
					</span>
				</div>
				<div className="h-2 w-full rounded-full bg-gray-200">
					<div
						className="h-2 rounded-full bg-emerald-500 transition-all duration-300"
						style={{
							width: `${String((answeredCount / totalQuestions) * 100)}%`,
						}}
					/>
				</div>
			</div>

			<Button
				type="submit"
				className="w-full"
				isLoading={isPending}
				disabled={answeredCount === 0}
			>
				Selesai
			</Button>
		</form>
	);
};
