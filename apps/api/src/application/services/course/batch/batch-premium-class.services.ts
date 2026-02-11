import { inject, injectable } from "inversify";
import { DBError } from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IBatchPremiumClass } from "../../../../infrastructure/entity/interfaces/course/batch.interface.js";
import { BatchPremiumClassDTO } from "../../../dtos/course/batch-premium-class-dto.js";
import "reflect-metadata";

@injectable()
export class BatchPremiumClassServices {
	constructor(
		@inject(TYPES.batchPremiumClassRepo)
		private batchPremiumClassRepo: IBatchPremiumClass,
	) {}

	async getAll() {
		try {
			const data = await this.batchPremiumClassRepo.getAll();
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllByPremiumClassId(premiumClassId: string) {
		try {
			const data =
				await this.batchPremiumClassRepo.getAllByPremiumClassId(premiumClassId);
			return data.map((c) => new BatchPremiumClassDTO(c).forDetail());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async delete(id: string) {
		try {
			await this.batchPremiumClassRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async toggleActive(id: string) {
		try {
			const getBatchPremiumClass = await this.batchPremiumClassRepo.getOne(id);

			if (!getBatchPremiumClass) {
				throw new Error("BatchPremiumClass not found");
			}

			const { premiumClassId, isActive } = getBatchPremiumClass;

			await this.batchPremiumClassRepo.toggleActive(premiumClassId, {
				isActive: false,
			});

			if (!isActive) {
				await this.batchPremiumClassRepo.update(id, {
					isActive: true,
				});
			}

			return;
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}
}
