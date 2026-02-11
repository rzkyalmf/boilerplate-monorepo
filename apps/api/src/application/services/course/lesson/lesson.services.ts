import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IChapter } from "../../../../infrastructure/entity/interfaces/course/chapter.interface.js";
import type { ILesson } from "../../../../infrastructure/entity/interfaces/course/lesson.interface.js";
import type { UpdateLesson } from "../../../../infrastructure/entity/types/course/lesson.type.js";
import { StorageServices } from "../../../communications/storage/storage.services.js";
import { LessonDTO } from "../../../dtos/course/lesson-dto.js";
import "reflect-metadata";

@injectable()
export class LessonServices {
	constructor(
		@inject(TYPES.lessonRepo) private lessonRepo: ILesson,
		@inject(TYPES.chapterRepo) private chapterRepo: IChapter,
		@inject(StorageServices) private storageServices: StorageServices,
	) {}

	async getAll() {
		try {
			const data = await this.lessonRepo.getAll();
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllByChapterId(chapterId: string) {
		try {
			const data = await this.lessonRepo.getAllByChapterId(chapterId);
			return data.map((c) => new LessonDTO(c).forDetail());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(slugOrId: string) {
		try {
			const data = await this.lessonRepo.getOne(slugOrId);
			return new LessonDTO(data).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(chapterId: string) {
		try {
			const getChapter = await this.chapterRepo.getOne(chapterId);

			if (!getChapter) {
				throw new NotFoundError("Chapter not found");
			}

			const createData = await this.lessonRepo.create(chapterId);

			return createData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(id: string, data: UpdateLesson) {
		try {
			const getLesson = await this.lessonRepo.getOne(id);

			if (!getLesson) {
				throw new NotFoundError("Lesson not found");
			}

			// Jika judul berubah, baru cek duplikat
			if (data.title && data.title !== getLesson.title) {
				const checkLesson = await this.lessonRepo.getOneByTitle(
					data.title,
					getLesson.chapterId,
				);

				// Cek apakah lesson ditemukan dan bukan lesson yang sedang di-edit
				if (checkLesson && checkLesson.id !== id) {
					throw new DBError("Lesson already exist");
				}
			}

			const updateLesson = await this.lessonRepo.update(id, data);
			return updateLesson;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	// Upload file PDF ke S3 (jika ada) lalu update record lesson
	async updateWithPdfUpload(id: string, data: UpdateLesson, filePdf?: File) {
		try {
			// Validasi lesson ada
			const getLesson = await this.lessonRepo.getOne(id);
			if (!getLesson) {
				throw new NotFoundError("Lesson not found");
			}

			// Cek duplikat jika judul berubah
			if (data.title && data.title !== getLesson.title) {
				const checkLesson = await this.lessonRepo.getOneByTitle(
					data.title,
					getLesson.chapterId,
				);
				if (checkLesson && checkLesson.id !== id) {
					throw new DBError("Lesson already exist");
				}
			}

			// Jika file tidak tersedia atau nama kosong, update tanpa mengubah file
			if (!filePdf || !filePdf.name) {
				const updateLesson = await this.lessonRepo.update(id, data);
				return updateLesson;
			}

			// Upload ke S3/MinIO
			const folder = `lessons/${id}`;
			const safeName = filePdf.name.replace(/\s+/g, "_");

			await this.storageServices.uploadFile({
				key: safeName,
				body: filePdf,
				folder,
			});

			const s3KeyPath = `${folder}/${safeName}`;

			// Update lesson dengan path file baru
			const updatedLesson = await this.lessonRepo.update(id, {
				...data,
				filePdf: s3KeyPath,
			});

			// Hapus file lama jika ada (best-effort; error tidak menggagalkan proses)
			const oldPath = getLesson.filePdf;
			if (oldPath) {
				const lastSlash = oldPath.lastIndexOf("/");
				if (lastSlash !== -1) {
					const oldFolder = oldPath.substring(0, lastSlash);
					const oldKey = oldPath.substring(lastSlash + 1);
					try {
						await this.storageServices.deleteFile({
							folder: oldFolder,
							key: oldKey,
						});
					} catch (e) {
						console.error(
							"Failed to delete old lesson PDF:",
							{ id, oldPath },
							e,
						);
					}
				}
			}

			return updatedLesson;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.lessonRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
