import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
	type QuestionCategory,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IDiagnosisQuestion } from "../../entity/interfaces/diagnosis/diagnosis-question.interface.js";

@injectable()
export class DiagnosisQuestionRepository implements IDiagnosisQuestion {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.diagnosisQuestion.findMany({
				where: {
					isActive: true,
				},
				include: {
					choices: {
						where: {
							isActive: true,
						},
						include: {
							mizajCategory: true,
						},
					},
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve diagnosis questions from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving diagnosis questions",
			);
		}
	}

	async getById(id: string) {
		try {
			return await this.prisma.diagnosisQuestion.findUnique({
				where: {
					id,
					isActive: true,
				},
				include: {
					choices: {
						where: {
							isActive: true,
						},
						include: {
							mizajCategory: true,
						},
					},
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getById failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve diagnosis question from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving diagnosis question",
			);
		}
	}

	async getByCategory(category: QuestionCategory) {
		try {
			return await this.prisma.diagnosisQuestion.findMany({
				where: {
					category,
					isActive: true,
				},
				include: {
					choices: {
						where: {
							isActive: true,
						},
						include: {
							mizajCategory: true,
						},
					},
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getByCategory failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					`Failed to retrieve diagnosis questions with category ${category} from database`,
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving diagnosis questions by category",
			);
		}
	}
}
