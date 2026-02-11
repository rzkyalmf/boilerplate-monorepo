import type {
	Chapter,
	Exam,
	Question,
} from "../../../../generated/prisma/client.js";

type ExamWithChapterAndQuestions = Exam & {
	chapter?: Pick<Chapter, "id" | "title" | "index" | "slug">;
	questions?: Question[];
};

export class ExamDTO {
	private exam: ExamWithChapterAndQuestions;

	constructor(exam: ExamDTO["exam"]) {
		this.exam = exam;
	}

	forDetail() {
		return {
			id: this.exam.id,
			chapterId: this.exam.chapter?.id,
			totalQuestions: this.exam.questions?.length ?? 0,
			chapterTitle: this.exam.chapter?.title,
			chapterSlug: this.exam.chapter?.slug,
			chapterIndex: this.exam.chapter?.index,
		};
	}
}
