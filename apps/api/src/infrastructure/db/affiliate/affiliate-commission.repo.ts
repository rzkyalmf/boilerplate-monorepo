import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IAffiliateCommission } from "../../entity/interfaces/affiliate/affiliate-commission.interface.js";
import type { UpdateAffiliateCommission } from "../../entity/types/affiliate/affiliate-commission.type.js";

@injectable()
export class AffiliateCommissionRepository implements IAffiliateCommission {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async create(data: {
		amount: number;
		affiliateCodeId: string;
		transactionId: string;
		status?: "PENDING" | "PAID" | "CANCELLED";
	}) {
		try {
			const newAffiliateCommission =
				await this.prisma.affiliateCommission.create({
					data: {
						amount: data.amount,
						affiliateCodeId: data.affiliateCodeId,
						transactionId: data.transactionId,
						status: data.status || "PENDING",
					},
				});

			return newAffiliateCommission;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create affiliate commission in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating affiliate commission",
			);
		}
	}

	async update(id: string, data: UpdateAffiliateCommission) {
		try {
			const updatedAffiliateCommission =
				await this.prisma.affiliateCommission.update({
					where: {
						id: id,
					},
					data: {
						amount: data.amount,
						status: "PENDING",
						paidAt: data.paidAt,
					},
				});

			return updatedAffiliateCommission;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Affiliate commission not found");
				}
				throw new DBError("Failed to update affiliate commission in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating affiliate commission",
			);
		}
	}
}
