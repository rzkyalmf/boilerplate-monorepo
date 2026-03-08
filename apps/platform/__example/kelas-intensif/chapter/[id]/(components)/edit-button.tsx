"use client";

import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { chapterDetailAtom, openEditChapterAtom } from "@/context/atom";
import type { Chapter } from "@/types/models/chapter";

interface TriggerButtonProps {
	data: Chapter;
}

export const ChapterEditButton = ({ data }: TriggerButtonProps) => {
	const setOpen = useSetAtom(openEditChapterAtom);
	const setChapterDetail = useSetAtom(chapterDetailAtom);

	return (
		<div>
			<Button
				onClick={() => {
					setChapterDetail(data);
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
