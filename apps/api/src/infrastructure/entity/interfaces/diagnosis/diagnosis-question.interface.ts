import type {
	DiagnosisQuestion,
	QuestionCategory,
} from "../../../../../generated/prisma/client.js";

export interface IDiagnosisQuestion {
	getAll: () => Promise<DiagnosisQuestion[]>;
	getById: (id: string) => Promise<DiagnosisQuestion | null>;
	getByCategory: (category: QuestionCategory) => Promise<DiagnosisQuestion[]>;
}
