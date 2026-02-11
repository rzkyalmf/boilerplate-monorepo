import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type { UpdateExam } from "../../../entity/types/course/exam.type.js";

@injectable()
export class ExamRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.exam.findMany();
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve exams from database");
			}

			throw new DBError("Unexpected error occurred while retrieving exams");
		}
	}

	async getOne(idOrSlug: string) {
		try {
			const exam = await this.prisma.exam.findFirst({
				where: {
					OR: [
						{
							id: idOrSlug,
						},
						{
							chapter: {
								slug: idOrSlug,
							},
						},
					],
				},

				include: {
					chapter: true,
					questions: {
						include: {
							choices: true,
						},
					},
				},
			});

			if (!exam) {
				throw new NotFoundError("exam not found");
			}

			return exam;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve exam from database");
		}
	}

	async create(chapterId: string) {
		try {
			const createdExam = await this.prisma.exam.create({
				data: {
					chapterId,
				},
			});

			return createdExam;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Exam with this title already exists");
				}
				throw new DBError("Failed to create exam in database");
			}

			throw new DBError("Unexpected error occurred while creating exam");
		}
	}

	async update(id: string, data: UpdateExam) {
		try {
			const updatedExam = await this.prisma.exam.update({
				where: {
					id,
				},
				data,
			});

			return updatedExam;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Exam not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Exam with this title already exists");
				}
				throw new DBError("Failed to update exam in database");
			}

			throw new DBError("Unexpected error occurred while updating exam");
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.exam.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Exam not found");
				}
				throw new DBError("Failed to delete exam from database");
			}

			throw new DBError("Unexpected error occurred while deleting exam");
		}
	}
}
