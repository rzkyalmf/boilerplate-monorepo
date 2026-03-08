"use client";

import { CircleCheck } from "lucide-react";

import { TruncatedText } from "@/components/layout/truncated-text";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import type { Question } from "@/types/models/question";

import { DeleteQuestionButton } from "./delete-button";
import { QuestionEditButton } from "./edit-button";

interface QuestionCardListProps {
	question: Question[];
}

export const QuestionCardList = ({ question }: QuestionCardListProps) => {
	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 px-4">
			{question.map((item, index) => (
				<Card key={item.id} className="w-[480px] mx-auto">
					<CardHeader>
						<CardTitle className="text-base font-semibold text-gray-800">
							Soal #{index + 1}
						</CardTitle>
					</CardHeader>

					<CardContent className="space-y-3 text-sm text-gray-700">
						<TruncatedText content={item.text} maxLength={100} />

						{item.choices.slice(0, 4).map((choice, i) => (
							<div
								key={choice.id}
								className={`flex items-start justify-between ${
									choice.isCorrect ? "bg-green-50 border border-green-300" : ""
								} rounded-md px-3 py-2`}
							>
								<span className="font-medium mr-2">
									{String.fromCharCode(65 + i)}.
								</span>
								<div className="flex-1 text-left">{choice.text}</div>
								{choice.isCorrect && (
									<CircleCheck className="w-4 h-4 text-green-500 ml-2 mt-1" />
								)}
							</div>
						))}
					</CardContent>

					<CardFooter className="flex justify-end gap-2">
						<QuestionEditButton data={item} />
						<DeleteQuestionButton questionId={item.id} />
					</CardFooter>
				</Card>
			))}
		</div>
	);
};
