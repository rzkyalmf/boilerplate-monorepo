import type {
	Chapter,
	Lesson,
} from "../../../../../generated/prisma/client.js";
import type { UpdateLesson } from "../../types/course/lesson.type.js";

// Interface Lesson
export interface ILesson {
	getAll: () => Promise<Lesson[]>;
	getAllByChapterId: (chapterId: string) => Promise<Lesson[]>;
	getOne: (slugOrId: string) => Promise<Lesson>;
	getOneByTitle: (title: string, chapterId: string) => Promise<Lesson>;
	create: (premiumClassId: string) => Promise<Chapter>;
	update: (id: string, data: UpdateLesson) => Promise<Lesson>;
	delete: (id: string) => Promise<void>;
}
