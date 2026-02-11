import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IChoice } from "../../../../infrastructure/entity/interfaces/course/choice.interface.js";
import type { IExam } from "../../../../infrastructure/entity/interfaces/course/exam.interface.js";
import type { IQuestion } from "../../../../infrastructure/entity/interfaces/course/question.interface.js";
import type { UpdateQuestion } from "../../../../infrastructure/entity/types/course/question.type.js";
import { QuestionDTO } from "../../../dtos/course/question-dto.js";
import "reflect-metadata";

@injectable()
export class QuestionServices {
	constructor(
		@inject(TYPES.questionRepo) private questionRepo: IQuestion,
		@inject(TYPES.choiceRepo) private choiceRepo: IChoice,
		@inject(TYPES.examRepo) private examRepo: IExam,
	) {}

	async getAll() {
		try {
			const data = await this.questionRepo.getAll();
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllByExamId(examId: string) {
		try {
			const data = await this.questionRepo.getAllByExamId(examId);
			return data.map((c) => new QuestionDTO(c).forList());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.questionRepo.getOne(id);
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(examId: string) {
		try {
			const getExam = await this.examRepo.getOne(examId);

			if (!getExam) {
				throw new NotFoundError("Exam not found");
			}

			const createData = await this.questionRepo.create(examId);
			await this.choiceRepo.create(createData.id);

			return createData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(id: string, data: UpdateQuestion) {
		try {
			const question = await this.questionRepo.getOne(id);
			if (!question) {
				throw new NotFoundError("Question not found");
			}

			// Update question text
			await this.questionRepo.update(id, { text: data.text });

			// Update choices jika ada
			if (data.choices && data.choices.length > 0) {
				for (const choice of data.choices) {
					await this.choiceRepo.update(choice.id, {
						text: choice.text,
						isCorrect: choice.isCorrect,
					});
				}
			}

			return { success: true };
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.questionRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
