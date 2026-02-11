import type { LessonProgress } from "../../../../../generated/prisma/client.js";

export interface ILessonProgress {
	getMany: (userId: string, lessonIds: string[]) => Promise<LessonProgress[]>;
	getOne: (userId: string, lessonId: string) => Promise<LessonProgress>;
	create: (userId: string, lessonId: string) => Promise<LessonProgress>;
	update: (
		userId: string,
		lessonId: string,
		isWatched: boolean,
	) => Promise<LessonProgress>;
}
