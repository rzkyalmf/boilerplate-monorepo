import { inject, injectable } from "inversify";
import { DBError } from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { ILesson } from "../../../../infrastructure/entity/interfaces/course/lesson.interface.js";
import type { ILessonProgress } from "../../../../infrastructure/entity/interfaces/course/lesson-progress.interface.js";
import "reflect-metadata";

@injectable()
export class LessonProgressServices {
	constructor(
		@inject(TYPES.lessonProgressRepo)
		private lessonProgressRepo: ILessonProgress,
		@inject(TYPES.lessonRepo) private lessonRepo: ILesson,
	) {}

	async getOne(userId: string, lessonId: string) {
		try {
			const data = await this.lessonProgressRepo.getOne(userId, lessonId);

			return {
				userId,
				lessonId,
				isWatched: data?.isWatched ?? false, // default jika tidak ditemukan
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async toggleProgress(userId: string, lessonId: string) {
		try {
			const existing = await this.lessonProgressRepo.getOne(userId, lessonId);

			if (!existing) {
				// Jika belum ada, buat dan set isWatched = true
				return await this.lessonProgressRepo.create(userId, lessonId);
			}

			// Jika sudah ada, toggle isWatched (true -> false atau sebaliknya)
			const newStatus = !existing.isWatched;
			return await this.lessonProgressRepo.update(userId, lessonId, newStatus);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}

			throw error;
		}
	}

	async checkAccess(userId: string, chapterId: string) {
		try {
			const lessons = await this.lessonRepo.getAllByChapterId(chapterId);

			if (!lessons || lessons.length === 0) {
				return { hasAccess: false };
			}

			// Ambil semua lessonId
			const lessonIds = lessons.map((lesson) => lesson.id);

			// Ambil semua progress lesson user untuk lesson dalam chapter ini
			const progresses = await this.lessonProgressRepo.getMany(
				userId,
				lessonIds,
			);

			// Buat map dari progress agar lebih cepat dicocokkan
			const progressMap = new Map(
				progresses.map((progress) => [progress.lessonId, progress.isWatched]),
			);

			// Cek apakah semua lesson sudah ditonton
			const allWatched = lessonIds.every(
				(lessonId) => progressMap.get(lessonId) === true,
			);

			return {
				hasAccess: allWatched,
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
