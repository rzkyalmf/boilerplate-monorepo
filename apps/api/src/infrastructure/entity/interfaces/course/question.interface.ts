import type { Question } from "../../../../../generated/prisma/client.js";
import type { UpdateQuestion } from "../../types/course/question.type.js";

export interface IQuestion {
	getAll: () => Promise<Question[]>;
	getAllByExamId: (examId: string) => Promise<Question[]>;
	getOne: (id: string) => Promise<Question>;
	create: (examId: string) => Promise<Question>;
	update: (id: string, data: UpdateQuestion) => Promise<Question>;
	delete: (id: string) => Promise<void>;
}
