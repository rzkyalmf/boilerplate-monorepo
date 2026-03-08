"use client";

import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { lessonDetailAtom, openEditLessonAtom } from "@/context/atom";
import type { Lesson } from "@/types/models/lesson";

interface TriggerButtonProps {
	data: Lesson;
}

export const LessonEditButton = ({ data }: TriggerButtonProps) => {
	const setOpen = useSetAtom(openEditLessonAtom);
	const setLessonDetail = useSetAtom(lessonDetailAtom);

	return (
		<div>
			<Button
				onClick={() => {
					setLessonDetail(data);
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
