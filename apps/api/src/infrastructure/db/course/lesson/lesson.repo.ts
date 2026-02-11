import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { generateRandomAlphaNumeric } from "../../../../application/helpers/crypto/crypto.helpers.js";
import { generateSlug } from "../../../../application/utils/generate-slug.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type { UpdateChapter } from "../../../entity/types/course/chapter.type.js";

@injectable()
export class LessonRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.lesson.findMany({
				orderBy: {
					title: "asc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOneByTitle failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve lesson from database");
			}

			throw new DBError("Unexpected error occurred while retrieving lesson");
		}
	}

	async getAllByChapterId(chapterId: string) {
		try {
			const data = await this.prisma.lesson.findMany({
				orderBy: {
					index: "asc",
				},
				where: {
					chapterId,
				},
			});
			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByChapterId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve lessons by chapter ID from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving lessons by chapter ID",
			);
		}
	}

	async getOne(slugOrId: string) {
		try {
			const lesson = await this.prisma.lesson.findFirst({
				where: {
					OR: [
						{
							id: slugOrId,
						},
						{
							slug: slugOrId,
						},
					],
				},
				include: {
					chapter: {
						select: {
							index: true,
						},
					},
				},
			});

			if (!lesson) {
				throw new NotFoundError("Lesson not found");
			}

			return lesson;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve lesson from database");
		}
	}

	async getOneByTitle(title: string, chapterId: string) {
		try {
			const lesson = await this.prisma.lesson.findFirst({
				where: {
					title,
					chapterId,
				},
			});

			return lesson;
		} catch (error) {
			console.error(`${this.constructor.name}.getOneByTitle failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve lesson by title from database");
		}
	}

	async create(chapterId: string) {
		try {
			const maxIndex = await this.prisma.lesson.aggregate({
				where: {
					chapterId,
				},
				_max: { index: true },
			});

			const nextIndex = (maxIndex._max.index ?? -1) + 1;

			const createdLesson = await this.prisma.lesson.create({
				data: {
					title: `New Lesson ${nextIndex + 1}`,
					slug: `${generateSlug(`New Lesson ${nextIndex + 1}`)}-${generateRandomAlphaNumeric(6)}`,
					time: 0,
					videoUrl: "-",
					index: nextIndex,
					chapterId: chapterId,
				},
			});

			return createdLesson;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Lesson with this title already exists");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid chapter ID provided");
				}
				throw new DBError("Failed to create lesson in database");
			}

			throw new DBError("Unexpected error occurred while creating lesson");
		}
	}

	async update(id: string, data: UpdateChapter) {
		try {
			const updatedLesson = await this.prisma.lesson.update({
				where: {
					id,
				},
				data,
			});

			return updatedLesson;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Lesson not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Lesson with this title already exists");
				}
				throw new DBError("Failed to update lesson in database");
			}

			throw new DBError("Unexpected error occurred while updating lesson");
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.lesson.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Lesson not found");
				}
				throw new DBError("Failed to delete lesson from database");
			}

			throw new DBError("Unexpected error occurred while deleting lesson");
		}
	}
}
