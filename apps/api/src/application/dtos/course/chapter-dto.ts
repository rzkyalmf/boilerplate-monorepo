import type {
	Chapter,
	Exam,
	Lesson,
	LessonProgress,
	Question,
} from "../../../../generated/prisma/client.js";

type LessonWithProgress = Lesson & {
	lessonProgress?: LessonProgress[];
};

type ChapterWithAll = Chapter & {
	lessons?: LessonWithProgress[];
	exams?: Exam & {
		questions: Question[];
	};
};

export class ChapterDTO {
	private chapter: ChapterWithAll;

	constructor(chapter: ChapterWithAll) {
		this.chapter = chapter;
	}

	// Untuk admin panel atau tabel ringkasan
	forAdminList() {
		const totalLessons = this.chapter.lessons?.length ?? 0;
		const totalDuration =
			this.chapter.lessons?.reduce((acc, lesson) => acc + lesson.time, 0) ?? 0;
		const totalQuestions = this.chapter.exams?.questions?.length ?? 0;

		return {
			id: this.chapter.id,
			title: this.chapter.title,
			slug: this.chapter.slug,
			index: this.chapter.index,
			examId: this.chapter.exams?.id ?? null,
			totalLessons,
			totalDuration,
			totalQuestions,
		};
	}

	// Untuk tampilan user: detail + lessons + progress
	forUserDetail() {
		const base = this.forAdminList();
		return {
			...base,
			lessons:
				this.chapter.lessons?.map((lesson) => ({
					id: lesson.id,
					title: lesson.title,
					slug: lesson.slug,
					videoUrl: lesson.videoUrl,
					time: lesson.time,
					isWatched: lesson.lessonProgress?.[0]?.isWatched ?? false,
					progressId: lesson.lessonProgress?.[0]?.id ?? null,
				})) ?? [],
		};
	}

	// Untuk single chapter (misal detail 1 chapter)
	forGetOne() {
		return {
			id: this.chapter.id,
			title: this.chapter.title,
			examId: this.chapter.exams?.id ?? null,
		};
	}
}
