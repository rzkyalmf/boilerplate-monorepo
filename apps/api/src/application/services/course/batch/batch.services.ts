import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type {
	IBatch,
	IBatchPremiumClass,
} from "../../../../infrastructure/entity/interfaces/course/batch.interface.js";
import type { IPremiumClass } from "../../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type {
	CreateBatch,
	UpdateBatch,
} from "../../../../infrastructure/entity/types/course/batch.type.js";
import { generateSlug } from "../../../utils/generate-slug.js";
import "reflect-metadata";

@injectable()
export class BatchServices {
	constructor(
		@inject(TYPES.premiumClassRepo) private premiumClassRepo: IPremiumClass,
		@inject(TYPES.batchRepo) private batchRepo: IBatch,
		@inject(TYPES.batchPremiumClassRepo)
		private batchPremiumClassRepo: IBatchPremiumClass,
	) {}

	async getAll() {
		try {
			const data = await this.batchRepo.getAll();
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.batchRepo.getOne(id);
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(premiumClassId: string, data: CreateBatch) {
		try {
			const getPremiumClass =
				await this.premiumClassRepo.getOne(premiumClassId);

			if (!getPremiumClass) {
				throw new NotFoundError("Premium class not found");
			}

			const createData = await this.batchRepo.create(data);

			await this.batchPremiumClassRepo.create({
				batchId: createData.id,
				premiumClassId: getPremiumClass.id,
			});

			return createData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(id: string, data: UpdateBatch) {
		try {
			const getBatch = await this.batchRepo.getOne(id);

			if (!getBatch) {
				throw new NotFoundError("Batch not found");
			}

			data.slug = generateSlug(data.batchName as string);

			const updateBatch = await this.batchRepo.update(id, data);
			return updateBatch;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.batchRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
