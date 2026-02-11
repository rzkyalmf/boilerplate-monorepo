import "reflect-metadata";

import { inject, injectable } from "inversify";
import { AffiliateStatus } from "../../../../generated/prisma/client.js";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IAffiliateCode } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-code.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import { AffiliateDashboardDTO } from "../../dtos/user/affiliate-dashboard-dto.js";
import { generateRandomCode } from "../../helpers/crypto/crypto.helpers.js";

@injectable()
export class AffiliateServices {
	constructor(
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.affiliateCodeRepo) private affiliateCodeRepo: IAffiliateCode,
	) {}

	async requestAffiliate(userId: string) {
		try {
			const user = await this.userRepo.getOne(userId);

			if (user.affiliateStatus !== AffiliateStatus.NONE) {
				throw new DBError("User already affiliated");
			}

			const update = await this.userRepo.update(userId, {
				affiliateStatus: AffiliateStatus.PENDING,
			});

			if (!update) {
				throw new DBError("Failed to update user");
			}

			return update;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllRequest() {
		try {
			return await this.userRepo.getAllByAffiliateStatus(
				AffiliateStatus.PENDING,
			);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async updateAffiliateStatus(userId: string, status: AffiliateStatus) {
		try {
			const user = await this.userRepo.getOne(userId);
			if (!user) {
				throw new DBError("User not found");
			}

			// Get existing affiliate code
			let affiliateCode = await this.affiliateCodeRepo.getByUserId(userId);

			// Handle ACTIVE status
			if (status === AffiliateStatus.ACTIVE) {
				// Create affiliate code if doesn't exist
				if (!affiliateCode) {
					const newAffiliateCode = generateRandomCode(4);
					await this.affiliateCodeRepo.create({
						code: newAffiliateCode,
						userId: userId,
						commissionType: "PERCENTAGE",
						commissionValue: 10,
						commissionInstallmentValue: 5,
					});

					// Get the newly created affiliate code
					affiliateCode = await this.affiliateCodeRepo.getByUserId(userId);
				}

				// Activate affiliate code
				if (affiliateCode) {
					await this.affiliateCodeRepo.update(affiliateCode.id, {
						isActive: true,
					});
				}
			}

			// Handle BANNED status
			if (status === AffiliateStatus.BANNED && affiliateCode) {
				await this.affiliateCodeRepo.update(affiliateCode.id, {
					isActive: false,
				});
			}

			// Update user affiliate status
			const updatedUser = await this.userRepo.update(userId, {
				affiliateStatus: status,
			});

			if (!updatedUser) {
				throw new DBError("Failed to update affiliate status");
			}

			return updatedUser;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getDashboard(userId: string) {
		try {
			const affiliateCode = await this.affiliateCodeRepo.getByUserId(userId);

			if (!affiliateCode) {
				throw new DBError("Affiliate code not found for this user");
			}

			return AffiliateDashboardDTO.forUserDashboard(affiliateCode);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async trackClick(referralCode: string) {
		// Validate referral code exists
		const affiliateCode = await this.affiliateCodeRepo.getByCode(referralCode);

		if (!affiliateCode) {
			throw new NotFoundError("Referral code not found");
		}

		// Increment click count
		const updatedAffiliateCode =
			await this.affiliateCodeRepo.incrementClicks(referralCode);

		if (!updatedAffiliateCode) {
			throw new NotFoundError(
				"Failed to track click - referral code not found",
			);
		}

		return;
	}
}
