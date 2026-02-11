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
export class ChapterRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.chapter.findMany({
				orderBy: {
					title: "asc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve chapters from database");
			}

			throw new DBError("Unexpected error occurred while retrieving chapters");
		}
	}

	async getAllByClassIdOrSlug(premiumClassIdOrSlug: string) {
		try {
			const data = await this.prisma.chapter.findMany({
				where: {
					OR: [
						{
							premiumClassId: premiumClassIdOrSlug,
						},
						{
							premiumClass: {
								slug: premiumClassIdOrSlug,
							},
						},
					],
				},
				orderBy: {
					index: "asc",
				},
				include: {
					lessons: {
						include: {
							lessonProgress: true,
						},
					},
					exams: {
						include: {
							questions: true,
						},
					},
				},
			});

			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByClassIdOrSlug failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve chapters by class ID or slug from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving chapters by class ID or slug",
			);
		}
	}

	async getAllBySlugWithProgress(slug: string, userId: string) {
		try {
			return this.prisma.chapter.findMany({
				where: {
					premiumClass: { slug },
				},
				orderBy: { index: "asc" },
				include: {
					lessons: {
						orderBy: { index: "asc" },
						include: {
							lessonProgress: {
								where: { userId },
							},
						},
					},
					exams: {
						include: { questions: true },
					},
				},
			});
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllBySlugWithProgress failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve chapters with progress from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving chapters with progress",
			);
		}
	}

	async getOne(id: string) {
		try {
			const chapter = await this.prisma.chapter.findFirst({
				where: {
					id,
				},
				include: {
					exams: {
						include: {
							questions: true,
						},
					},
				},
			});

			if (!chapter) {
				throw new NotFoundError("Chapter not found");
			}

			return chapter;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve chapter from database");
		}
	}

	async getOneByTitle(title: string, premiumClassId: string) {
		try {
			const chapter = await this.prisma.chapter.findFirst({
				where: {
					title,
					premiumClassId,
				},
			});

			return chapter;
		} catch (error) {
			console.error(`${this.constructor.name}.getOneByTitle failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve chapter by title from database");
		}
	}

	async create(premiumClassId: string) {
		try {
			const maxIndex = await this.prisma.chapter.aggregate({
				where: { premiumClassId },
				_max: { index: true },
			});

			const nextIndex = (maxIndex._max.index ?? -1) + 1;

			const createChapter = await this.prisma.chapter.create({
				data: {
					title: `New Chapter ${nextIndex + 1}`,
					slug: `${generateSlug(`New Chapter ${nextIndex + 1}`)}-${generateRandomAlphaNumeric(6)}`,
					index: nextIndex,
					premiumClassId,
				},
			});

			return createChapter;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Chapter with this title already exists");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid premium class ID provided");
				}
				throw new DBError("Failed to create chapter in database");
			}

			throw new DBError("Unexpected error occurred while creating chapter");
		}
	}

	async update(id: string, data: UpdateChapter) {
		try {
			const updatedChapter = await this.prisma.chapter.update({
				where: {
					id,
				},
				data,
			});

			return updatedChapter;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Chapter not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Chapter with this title already exists");
				}
				throw new DBError("Failed to update chapter in database");
			}

			throw new DBError("Unexpected error occurred while updating chapter");
		}
	}

	async delete(id: string) {
		try {
			const chapter = await this.prisma.chapter.findUnique({
				where: { id },
				select: { index: true, premiumClassId: true },
			});

			if (!chapter) {
				throw new NotFoundError("Chapter not found");
			}

			await this.prisma.chapter.delete({ where: { id } });

			// Geser index setelahnya
			await this.prisma.chapter.updateMany({
				where: {
					premiumClassId: chapter.premiumClassId,
					index: { gt: chapter.index },
				},
				data: { index: { decrement: 1 } },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof NotFoundError) throw error;
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Chapter not found");
				}
				throw new DBError("Failed to delete chapter from database");
			}

			throw new DBError("Unexpected error occurred while deleting chapter");
		}
	}
}
