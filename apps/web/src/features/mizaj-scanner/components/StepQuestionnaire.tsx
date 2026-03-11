import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Progress } from "@ithbi/ui/progress";
import { RadioGroup, RadioGroupItem } from "@ithbi/ui/radio-group";
import { Skeleton } from "@ithbi/ui/skeleton";
import { useAtom } from "jotai";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
	type QuestionData,
	useGetQuestions,
} from "@/features/mizaj-scanner/api/queries";
import { questionnaireAnswersAtom } from "@/features/mizaj-scanner/stores/diagnosis-store";

export const StepQuestionnaire = () => {
	const { data: questions, isLoading } = useGetQuestions();
	const [answers, setAnswers] = useAtom(questionnaireAnswersAtom);

	const [currentIndex, setCurrentIndex] = useState(0);

	const [initialized, setInitialized] = useState(false);

	useEffect(() => {
		if (!questions || initialized) return;

		const answeredIds = new Set(answers.map((a) => a.questionId));

		const firstUnansweredIndex = questions.findIndex(
			(q) => !answeredIds.has(q.id),
		);

		setCurrentIndex(
			firstUnansweredIndex === -1 ? questions.length - 1 : firstUnansweredIndex,
		);

		setInitialized(true);
	}, [questions, answers, initialized]);

	/* =====================================================
     DERIVED DATA
  ===================================================== */

	const total = questions?.length ?? 0;
	const currentQuestion: QuestionData | undefined = questions?.[currentIndex];
	const currentAnswer = useMemo(() => {
		if (!currentQuestion) return undefined;
		return answers.find((a) => a.questionId === currentQuestion.id);
	}, [answers, currentQuestion]);
	const progress = total ? ((currentIndex + 1) / total) * 100 : 0;

	/* =====================================================
     ANSWER HANDLER
  ===================================================== */

	const saveAnswer = (choiceId: string, choiceText?: string) => {
		if (!currentQuestion) return;
		setAnswers((prev) => {
			const filtered = prev.filter((a) => a.questionId !== currentQuestion.id);
			return [
				...filtered,
				{ questionId: currentQuestion.id, choiceId, choiceText },
			];
		});
	};

	/* =====================================================
     INTERNAL NAVIGATION
  ===================================================== */

	const handleNext = () => {
		if (currentIndex < total - 1) {
			setCurrentIndex((i) => i + 1);
		}
	};

	const handleBack = () => {
		if (currentIndex > 0) {
			setCurrentIndex((i) => i - 1);
		}
	};

	/* =====================================================
     LOADING & ERROR STATES
  ===================================================== */

	if (isLoading) {
		return (
			<div className="space-y-6 max-w-2xl mx-auto">
				<Skeleton className="h-8 w-3/4 mx-auto" />
				{[1, 2, 3, 4].map((i) => (
					<Skeleton key={i} className="h-16 w-full rounded-lg" />
				))}
			</div>
		);
	}

	if (!questions || !currentQuestion) {
		return (
			<div className="text-center p-8">
				<p className="text-muted-foreground">Gagal memuat pertanyaan.</p>
			</div>
		);
	}

	/* =====================================================
     UI
  ===================================================== */

	return (
		<div className="w-full max-w-3xl mx-auto space-y-8">
			{/* QUESTION CARD */}
			<Card className="border-none shadow-none bg-transparent">
				<CardHeader className="text-center px-0 pb-6 space-y-3">
					<CardTitle className="text-xl md:text-2xl font-bold leading-snug">
						{currentIndex + 1}. {currentQuestion.text}
					</CardTitle>
				</CardHeader>

				<CardContent className="px-0">
					<RadioGroup
						value={currentAnswer?.choiceId || ""}
						onValueChange={(val) => {
							const selected = currentQuestion.choices.find(
								(c) => c.id === val,
							);
							saveAnswer(val, selected?.text);
						}}
						className="space-y-3"
					>
						{currentQuestion.choices.map((choice) => {
							const selected = currentAnswer?.choiceId === choice.id;
							return (
								<label
									key={choice.id}
									htmlFor={choice.id}
									className={`flex items-start sm:items-center justify-between p-4 sm:p-5 rounded-xl border cursor-pointer transition-all duration-200 ${
										selected
											? "border-emerald-400 bg-emerald-50 shadow-sm"
											: "border-border bg-card hover:border-primary/30"
									}`}
								>
									<div className="flex items-start sm:items-center gap-3 sm:gap-4">
										<RadioGroupItem value={choice.id} id={choice.id} />
										<span
											className={`font-medium text-sm sm:text-base ${selected ? "text-primary" : "text-foreground"}`}
										>
											{choice.text}
										</span>
									</div>
									{selected && <Check className="w-4 h-4 text-emerald-600" />}
								</label>
							);
						})}
					</RadioGroup>
				</CardContent>
			</Card>

			{/* INTERNAL NAVIGATION */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-6 border-t">
				<Button
					variant="outline"
					onClick={handleBack}
					disabled={currentIndex === 0}
					className="gap-2 w-full sm:w-auto"
				>
					<ArrowLeft className="w-4 h-4" />
					Sebelumnya
				</Button>
				<Button
					onClick={handleNext}
					disabled={currentIndex === total - 1}
					className="px-8 gap-2 w-full sm:w-auto"
				>
					Selanjutnya
					<ArrowRight className="w-4 h-4" />
				</Button>
			</div>

			{/* PROGRESS */}
			<div className="space-y-2 py-6">
				<div className="flex justify-between text-xs text-muted-foreground font-medium uppercase tracking-wider">
					<span>
						Pertanyaan {currentIndex + 1} dari {total}
					</span>
					<span>{Math.round(progress)}%</span>
				</div>
				<Progress value={progress} className="h-2" />
			</div>
		</div>
	);
};
