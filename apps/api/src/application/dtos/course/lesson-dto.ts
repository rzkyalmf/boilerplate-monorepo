import type { Lesson } from "../../../../generated/prisma/client.js";

type LessonWithChapter = Lesson & { chapter?: { index: number } };

export class LessonDTO {
	private lesson: LessonWithChapter;

	constructor(lesson: LessonDTO["lesson"]) {
		this.lesson = lesson;
	}

	forDetail() {
		return {
			id: this.lesson.id,
			title: this.lesson.title,
			slug: this.lesson.slug,
			time: this.lesson.time,
			videoUrl: this.lesson.videoUrl,
			index: this.lesson.index,
			filePdf: this.lesson.filePdf,

			chapterId: this.lesson.chapterId,
			chapterIndex: this.lesson.chapter?.index,
		};
	}
}
