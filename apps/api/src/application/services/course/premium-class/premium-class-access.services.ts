import { inject, injectable } from "inversify";
import { DBError } from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IPremiumClassAccess } from "../../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import { PremiumClassAccessDTO } from "../../../dtos/course/premium-class-access-dto.js";
import "reflect-metadata";

@injectable()
export class PremiumClassAccessServices {
	constructor(
		@inject(TYPES.premiumClassAccessRepo)
		private premiumClassAccessRepo: IPremiumClassAccess,
	) {}

	async getAllWithUserId(userId: string) {
		try {
			const data = await this.premiumClassAccessRepo.getAllWithUserId(userId);
			return data.map((c) => new PremiumClassAccessDTO(c).forDetail());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.premiumClassAccessRepo.getOne(id);
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async bannedActive(id: string) {
		try {
			const getPremiumClassAccessId =
				await this.premiumClassAccessRepo.getOne(id);

			if (!getPremiumClassAccessId) {
				throw new Error("Data not found");
			}

			const updated = await this.premiumClassAccessRepo.update(id, {
				onBanned: !getPremiumClassAccessId.onBanned,
			});

			return updated;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async checkAccess(userId: string, batchPremiumClassId: string) {
		try {
			const data =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					userId,
					batchPremiumClassId,
				);

			return !!data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
