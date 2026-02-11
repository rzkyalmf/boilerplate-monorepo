import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";

@injectable()
export class QuestionRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.question.findMany({
				orderBy: { index: "asc" },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve questions from database");
			}

			throw new DBError("Unexpected error occurred while retrieving questions");
		}
	}

	async getAllByExamId(examId: string) {
		try {
			return await this.prisma.question.findMany({
				where: { examId },
				orderBy: { index: "asc" },
				include: {
					choices: true,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByExamId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve questions from database");
			}

			throw new DBError("Unexpected error occurred while retrieving questions");
		}
	}

	async getOne(id: string) {
		try {
			const question = await this.prisma.question.findUnique({
				where: { id },
				include: {
					choices: true,
				},
			});

			if (!question) {
				throw new NotFoundError("Question not found");
			}

			return question;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) throw error;
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve question from database");
			}

			throw new DBError("Unexpected error occurred while retrieving question");
		}
	}

	async create(examId: string) {
		try {
			const maxIndex = await this.prisma.question.aggregate({
				where: { examId },
				_max: { index: true },
			});

			// Kalau belum ada soal sama sekali, mulai dari index 0
			const nextIndex = (maxIndex._max.index ?? -1) + 1;

			const createdQuestion = await this.prisma.question.create({
				data: {
					text: `Pertanyaan ${nextIndex + 1}`,
					index: nextIndex,
					examId,
				},
			});

			return createdQuestion;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Question with this content already exists");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid exam ID provided");
				}
				throw new DBError("Failed to create question in database");
			}

			throw new DBError("Unexpected error occurred while creating question");
		}
	}

	async update(id: string, data: { text?: string }) {
		try {
			return await this.prisma.question.update({
				where: { id },
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Question not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Question with this content already exists");
				}
				throw new DBError("Failed to update question in database");
			}

			throw new DBError("Unexpected error occurred while updating question");
		}
	}

	async delete(id: string) {
		try {
			// Dapatkan data soal yang mau dihapus (butuh examId & index)
			const question = await this.prisma.question.findUnique({
				where: { id },
				select: { index: true, examId: true },
			});

			if (!question) throw new NotFoundError("Question not found");

			// Hapus soal
			await this.prisma.question.delete({ where: { id } });

			// Geser semua soal setelahnya (index > deleted.index)
			await this.prisma.question.updateMany({
				where: {
					examId: question.examId,
					index: { gt: question.index },
				},
				data: { index: { decrement: 1 } },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof NotFoundError) throw error;
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Question not found");
				}
				throw new DBError("Failed to delete question from database");
			}

			throw new DBError("Unexpected error occurred while deleting question");
		}
	}
}
