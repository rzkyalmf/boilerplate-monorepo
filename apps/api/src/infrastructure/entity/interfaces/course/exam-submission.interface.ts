import type { ExamSubmission } from "../../../../../generated/prisma/client.js";
import type { CreateExamSubmission } from "../../types/course/exam-submission.type.js";

export interface IExamSubmission {
	getAll: () => Promise<ExamSubmission[]>;
	getByUserAndExam: (
		userId: string,
		examId: string,
	) => Promise<ExamSubmission | null>;
	getAllByUserId: (userId: string) => Promise<ExamSubmission[]>;
	create: (data: CreateExamSubmission) => Promise<ExamSubmission>;
	delete: (id: string) => Promise<void>;
}
