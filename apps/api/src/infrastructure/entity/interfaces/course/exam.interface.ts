import type { Exam } from "../../../../../generated/prisma/client.js";
import type { UpdateExam } from "../../types/course/exam.type.js";

// Interface Exam
export interface IExam {
	getAll: () => Promise<Exam[]>;
	getOne: (id: string) => Promise<Exam>;
	create: (chapterId: string) => Promise<Exam>;
	update: (id: string, data: UpdateExam) => Promise<Exam>;
	delete: (id: string) => Promise<void>;
}
