import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IChapter } from "../../../../infrastructure/entity/interfaces/course/chapter.interface.js";
import type { IExam } from "../../../../infrastructure/entity/interfaces/course/exam.interface.js";
import type { IPremiumClass } from "../../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type { UpdateChapter } from "../../../../infrastructure/entity/types/course/chapter.type.js";
import { ChapterDTO } from "../../../dtos/course/chapter-dto.js";
import "reflect-metadata";

@injectable()
export class ChapterServices {
	constructor(
		@inject(TYPES.premiumClassRepo) private premiumClassRepo: IPremiumClass,
		@inject(TYPES.chapterRepo) private chapterRepo: IChapter,
		@inject(TYPES.examRepo) private examRepo: IExam,
	) {}

	async getAll() {
		try {
			const data = await this.chapterRepo.getAll();
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllByClassId(premiumClassIdOrSlug: string) {
		try {
			const data =
				await this.chapterRepo.getAllByClassIdOrSlug(premiumClassIdOrSlug);
			return data.map((c) => new ChapterDTO(c).forAdminList());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllBySlug(slug: string, userId: string) {
		try {
			const data = await this.chapterRepo.getAllBySlugWithProgress(
				slug,
				userId,
			);

			return data.map((c) => new ChapterDTO(c).forUserDetail());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.chapterRepo.getOne(id);

			return new ChapterDTO(data).forGetOne();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(premiumClassId: string) {
		try {
			const getPremiumClass =
				await this.premiumClassRepo.getOne(premiumClassId);

			if (!getPremiumClass) {
				throw new NotFoundError("Premium class not found");
			}

			const createData = await this.chapterRepo.create(premiumClassId);
			await this.examRepo.create(createData.id);

			return createData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(id: string, data: UpdateChapter) {
		try {
			const getChapter = await this.chapterRepo.getOne(id);

			if (!getChapter) {
				throw new NotFoundError("Chapter not found");
			}

			// Jika judul berubah, baru cek duplikat
			if (data.title && data.title !== getChapter.title) {
				const checkChapter = await this.chapterRepo.getOneByTitle(
					data.title,
					getChapter.premiumClassId,
				);

				// Cek apakah chapter ditemukan dan bukan chapter yang sedang di-edit
				if (checkChapter && checkChapter.id !== id) {
					throw new DBError("Chapter already exist");
				}
			}

			const updateChapter = await this.chapterRepo.update(id, data);
			return updateChapter;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.chapterRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
