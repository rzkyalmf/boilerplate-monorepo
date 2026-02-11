import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";

@injectable()
export class LessonProgressRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getMany(userId: string, lessonIds: string[]) {
		try {
			const progresses = await this.prisma.lessonProgress.findMany({
				where: {
					userId,
					lessonId: {
						in: lessonIds,
					},
				},
			});

			return progresses;
		} catch (error) {
			console.error(`${this.constructor.name}.getMany failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve multiple lesson progress from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving lesson progresses",
			);
		}
	}

	async getOne(userId: string, lessonId: string) {
		try {
			const lessonProgress = await this.prisma.lessonProgress.findFirst({
				where: {
					userId,
					lessonId,
				},
			});

			return lessonProgress;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve lesson progress from database");
		}
	}

	async create(userId: string, lessonId: string) {
		try {
			const newLessonProgress = await this.prisma.lessonProgress.create({
				data: {
					userId,
					lessonId,
					isWatched: true,
				},
			});

			return newLessonProgress;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError(
						"Lesson progress for this user and lesson already exists",
					);
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid user ID or lesson ID provided");
				}
				throw new DBError("Failed to create lesson progress in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating lesson progress",
			);
		}
	}

	async update(userId: string, lessonId: string, isWatched: boolean) {
		try {
			const updatedLessonProgress = await this.prisma.lessonProgress.update({
				where: {
					userId_lessonId: {
						userId,
						lessonId,
					},
				},
				data: {
					isWatched,
				},
			});

			return updatedLessonProgress;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Lesson progress not found");
				}
				throw new DBError("Failed to update lesson progress in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating lesson progress",
			);
		}
	}
}
