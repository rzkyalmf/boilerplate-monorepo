"use client";

import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader } from "@ithbi/ui/card";
import { useEffect, useState } from "react";
import { TruncatedText } from "@/components/layout/truncated-text";
import type { Question } from "@/types/models/question";

import { submitExam } from "../../../action";

interface QuestionCardUserProps {
	question: Question[];
	examId: string;
	classPremiumSlug: string;
	chapterSlug: string;
}

export const QuestionCardUser = ({
	question,
	examId,
	classPremiumSlug,
	chapterSlug,
}: QuestionCardUserProps) => {
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const currentQuestion = question[currentIndex];

	const handleChoiceSelect = (questionId: string, choiceId: string) => {
		setAnswers((prev) => ({
			...prev,
			[questionId]: choiceId,
		}));
	};

	const handleNext = () => {
		if (currentIndex < question.length - 1) {
			setCurrentIndex((prev) => prev + 1);
		}
	};

	const handlePrev = () => {
		if (currentIndex > 0) {
			setCurrentIndex((prev) => prev - 1);
		}
	};

	// Auto-save answers to localStorage
	useEffect(() => {
		const savedAnswers = localStorage.getItem(`exam-${examId}-answers`);
		if (savedAnswers) {
			try {
				const parsedAnswers = JSON.parse(savedAnswers) as Record<
					string,
					string
				>;
				setAnswers(parsedAnswers);
			} catch (error) {
				console.error("Error parsing saved answers:", error);
			}
		}
	}, [examId]);

	useEffect(() => {
		localStorage.setItem(`exam-${examId}-answers`, JSON.stringify(answers));
	}, [answers, examId]);

	const handleSubmit = async () => {
		// Reset error state
		setError(null);

		// Validasi semua soal sudah dijawab
		const unansweredQuestions = question.filter((q) => !answers[q.id]);

		if (unansweredQuestions.length > 0) {
			setError(
				`Masih ada ${String(
					unansweredQuestions.length,
				)} soal yang belum dijawab`,
			);
			return;
		}

		// Konfirmasi sebelum submit
		const confirmed = window.confirm(
			"Apakah Anda yakin ingin mengirim jawaban? Jawaban tidak dapat diubah setelah dikirim.",
		);

		if (!confirmed) {
			return;
		}

		setIsSubmitting(true);

		try {
			const payload = Object.entries(answers).map(([questionId, choiceId]) => ({
				questionId,
				choiceId,
			}));

			const result = await submitExam(examId, payload);

			if (result.status === "success") {
				// Clear localStorage setelah submit berhasil
				localStorage.removeItem(`exam-${examId}-answers`);

				// Redirect ke halaman hasil atau kembali ke daftar ujian
				window.location.href = `/ujian/${classPremiumSlug}/${chapterSlug}`;
				return;
			} else {
				setError(result.message || "Terjadi kesalahan saat mengirim jawaban");
			}
		} catch (error) {
			console.error("Submit error:", error);
			setError("Terjadi kesalahan saat mengirim jawaban");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				void handleSubmit();
			}}
		>
			<Card className="w-[480px] max-w-xl mx-auto">
				<CardHeader>
					<div className="flex items-center justify-start gap-2 text-gray-600">
						{currentIndex + 1}.
						<TruncatedText content={currentQuestion.text} maxLength={100} />
					</div>
				</CardHeader>

				<CardContent className="space-y-4 text-sm text-gray-700">
					{currentQuestion.choices.slice(0, 4).map((choice, i) => {
						const letter = String.fromCharCode(65 + i);
						return (
							<label
								key={choice.id}
								className="flex items-center gap-2 border rounded-md px-3 py-2 cursor-pointer hover:bg-gray-50"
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

				<CardContent className="flex justify-between items-center">
					<Button
						variant="outline"
						type="button"
						onClick={handlePrev}
						disabled={currentIndex === 0}
					>
						Sebelumnya
					</Button>

					<p className="text-sm text-gray-400">
						{currentIndex + 1} dari {question.length}
					</p>

					<Button
						disabled={currentIndex === question.length - 1}
						variant="outline"
						type="button"
						onClick={handleNext}
					>
						Selanjutnya
					</Button>
				</CardContent>
			</Card>

			{/* Error Message */}
			{error && (
				<div className="w-[480px] max-w-xl mx-auto mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
					<p className="text-red-600 text-sm">{error}</p>
				</div>
			)}

			{/* Progress Indicator */}
			<div className="w-[480px] max-w-xl mx-auto mt-4">
				<div className="flex justify-between text-xs text-gray-500 mb-2">
					<span>Progres Jawaban</span>
					<span>
						{Object.keys(answers).length} dari {question.length}
					</span>
				</div>
				<div className="w-full bg-gray-200 rounded-full h-2">
					<div
						className="bg-blue-600 h-2 rounded-full transition-all duration-300"
						style={{
							width: `${String(
								(Object.keys(answers).length / question.length) * 100,
							)}%`,
						}}
					/>
				</div>
			</div>

			<Button
				onClick={handleSubmit}
				type="submit"
				className="w-full mt-5"
				disabled={isSubmitting || Object.keys(answers).length === 0}
			>
				{isSubmitting ? "Mengirim..." : "Selesai"}
			</Button>
		</form>
	);
};
