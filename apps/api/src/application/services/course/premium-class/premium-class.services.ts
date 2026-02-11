import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IPremiumClass } from "../../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type {
	CreatePremiumClass,
	UpdatePremiumClass,
} from "../../../../infrastructure/entity/types/course/premium-class.type.js";
import { PremiumClassDTO } from "../../../dtos/course/premium-class-dto.js";
import { generateSlug } from "../../../utils/generate-slug.js";
import "reflect-metadata";

@injectable()
export class PremiumClassServices {
	constructor(
		@inject(TYPES.premiumClassRepo) private premiumClassRepo: IPremiumClass,
	) {}

	async getAllWithBatchActive() {
		try {
			const data = await this.premiumClassRepo.getAll();
			return data.map((c) => new PremiumClassDTO(c).forActiveBatch());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAll() {
		try {
			const data = await this.premiumClassRepo.getAll();
			return data.map((c) => new PremiumClassDTO(c).forDetail());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(idOrSlug: string) {
		try {
			const data = await this.premiumClassRepo.getOne(idOrSlug);
			return new PremiumClassDTO(data).forGetOne();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(data: CreatePremiumClass) {
		try {
			const createData = await this.premiumClassRepo.create(data);
			return createData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(id: string, data: UpdatePremiumClass) {
		try {
			const getClass = await this.premiumClassRepo.getOne(id);
			if (!getClass) throw new NotFoundError("Class not found");

			const isTitleChanged = data.title && data.title !== getClass.title;
			const isLevelChanged = data.level && data.level !== getClass.level;

			if (isTitleChanged || isLevelChanged) {
				const newTitle = data.title ?? getClass.title;
				const newLevel = data.level ?? getClass.level;

				const baseSlug = generateSlug(`${newTitle}-${newLevel}`);
				let finalSlug = baseSlug;

				// Cek duplikat slug di database
				const slugTaken = await this.premiumClassRepo.getOneBySlug(baseSlug);

				// Jika slug sudah dipakai oleh class lain (bukan class ini), tambahkan suffix unik
				if (slugTaken && slugTaken.id !== id) {
					const randomNumber = Math.floor(Math.random() * 9000) + 1000; // 4 digit
					finalSlug = `${baseSlug}-${randomNumber}`;
				}

				data.slug = finalSlug;
			}

			return await this.premiumClassRepo.update(id, data);
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.premiumClassRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
