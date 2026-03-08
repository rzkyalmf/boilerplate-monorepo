"use client";

import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { openEditQuestionAtom, questionDetailAtom } from "@/context/atom";
import type { Question } from "@/types/models/question";

interface TriggerButtonProps {
	data: Question;
}

export const QuestionEditButton = ({ data }: TriggerButtonProps) => {
	const setOpen = useSetAtom(openEditQuestionAtom);
	const setQuestionDetail = useSetAtom(questionDetailAtom);

	return (
		<div>
			<Button
				onClick={() => {
					setQuestionDetail(data);
					setOpen(true);
				}}
				className="w-fit"
				size="sm"
				variant={"outline"}
			>
				Edit
			</Button>
		</div>
	);
};
