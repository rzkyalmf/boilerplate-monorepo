import { inject, injectable } from "inversify";
import type { QuestionCategory } from "../../../../generated/prisma/client.js";
import { DBError } from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IDiagnosisQuestion } from "../../../infrastructure/entity/interfaces/diagnosis/diagnosis-question.interface.js";
import { DiagnosisQuestionDTO } from "../../dtos/diagnosis/diagnosis-question-dto.js";
import "reflect-metadata";

@injectable()
export class DiagnosisQuestionServices {
	constructor(
		@inject(TYPES.diagnosisQuestionRepo)
		private diagnosisQuestionRepo: IDiagnosisQuestion,
	) {}

	async getAll() {
		try {
			const data = await this.diagnosisQuestionRepo.getAll();
			return data.map((question) =>
				new DiagnosisQuestionDTO(question).forList(),
			);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getByCategory(category: QuestionCategory) {
		try {
			const data = await this.diagnosisQuestionRepo.getByCategory(category);
			return data.map((question) =>
				new DiagnosisQuestionDTO(question).forList(),
			);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
