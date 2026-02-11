import { inject, injectable } from "inversify";
import { DBError } from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IExam } from "../../../../infrastructure/entity/interfaces/course/exam.interface.js";
import { ExamDTO } from "../../../dtos/course/exam-dto.js";
import "reflect-metadata";

@injectable()
export class ExamServices {
	constructor(@inject(TYPES.examRepo) private examRepo: IExam) {}

	async getExamByChapterSlug(chapterSlug: string) {
		try {
			const exam = await this.examRepo.getOne(chapterSlug);

			if (!exam) {
				throw new DBError("Exam not found");
			}

			return new ExamDTO(exam).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
