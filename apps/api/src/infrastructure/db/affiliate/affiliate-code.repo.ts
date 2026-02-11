import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IAffiliateCode } from "../../entity/interfaces/affiliate/affiliate-code.interface.js";
import type {
	CreateAffiliateCode,
	UpdateAffiliateCode,
} from "../../entity/types/affiliate/affiliate-code.type.js";

@injectable()
export class AffiliateCodeRepository implements IAffiliateCode {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getByUserId(userId: string) {
		try {
			const data = await this.prisma.affiliateCode.findFirst({
				where: {
					userId: userId,
				},
				include: {
					commissions: {
						include: {
							transaction: {
								include: {
									user: {
										select: {
											name: true,
											email: true,
										},
									},
									batchPremiumClass: {
										include: {
											premiumClass: {
												select: {
													title: true,
												},
											},
										},
									},
								},
							},
						},
					},
					referredUsers: true,
					transactions: true,
				},
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve affiliate code from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving affiliate code",
			);
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.prisma.affiliateCode.findUnique({
				where: {
					id: id,
				},
				include: {
					commissions: {
						include: {
							transaction: {
								include: {
									user: {
										select: {
											name: true,
											email: true,
										},
									},
									batchPremiumClass: {
										include: {
											premiumClass: {
												select: {
													title: true,
												},
											},
										},
									},
								},
							},
						},
					},
					referredUsers: true,
					transactions: true,
				},
			});

			if (!data) {
				throw new NotFoundError("Affiliate code not found");
			}

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve affiliate code from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving affiliate code",
			);
		}
	}

	async getByCode(code: string) {
		try {
			const data = await this.prisma.affiliateCode.findUnique({
				where: {
					code: code,
				},
				include: {
					commissions: {
						include: {
							transaction: {
								include: {
									user: {
										select: {
											name: true,
											email: true,
										},
									},
									batchPremiumClass: {
										include: {
											premiumClass: {
												select: {
													title: true,
												},
											},
										},
									},
								},
							},
						},
					},
					referredUsers: true,
					transactions: true,
				},
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getByCode failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve affiliate code from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving affiliate code",
			);
		}
	}

	async create(data: CreateAffiliateCode) {
		try {
			const newAffiliateCode = await this.prisma.affiliateCode.create({
				data: {
					code: data.code,
					userId: data.userId,
					commissionType: data.commissionType || "PERCENTAGE",
					commissionValue: data.commissionValue || 10,
					commissionInstallmentValue: data.commissionInstallmentValue || 5,
				},
			});

			return newAffiliateCode;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create affiliate code in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating affiliate code",
			);
		}
	}

	async incrementClicks(code: string) {
		try {
			const updatedAffiliateCode = await this.prisma.affiliateCode.update({
				where: {
					code: code,
				},
				data: {
					totalClicks: {
						increment: 1,
					},
				},
			});

			return updatedAffiliateCode;
		} catch (error) {
			console.error(`${this.constructor.name}.incrementClicks failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					return null; // Record not found
				}
				throw new DBError("Failed to increment clicks in database");
			}

			throw new DBError("Unexpected error occurred while incrementing clicks");
		}
	}

	async incrementConversions(affiliateCodeId: string) {
		try {
			const updatedAffiliateCode = await this.prisma.affiliateCode.update({
				where: {
					id: affiliateCodeId,
				},
				data: {
					totalConversions: {
						increment: 1,
					},
				},
			});

			return updatedAffiliateCode;
		} catch (error) {
			console.error(
				`${this.constructor.name}.incrementConversions failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					return null; // Record not found
				}
				throw new DBError("Failed to increment conversions in database");
			}

			throw new DBError(
				"Unexpected error occurred while incrementing conversions",
			);
		}
	}

	async update(id: string, data: UpdateAffiliateCode) {
		try {
			const updatedAffiliateCode = await this.prisma.affiliateCode.update({
				where: {
					id: id,
				},
				data: {
					code: data.code,
					commissionType: data.commissionType,
					commissionValue: data.commissionValue,
					commissionInstallmentValue: data.commissionInstallmentValue,
					isActive: data.isActive,
					totalClicks: data.totalClicks,
					totalConversions: data.totalConversions,
					totalEarnings: data.totalEarnings,
				},
			});

			return updatedAffiliateCode;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Affiliate code not found");
				}
				throw new DBError("Failed to update affiliate code in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating affiliate code",
			);
		}
	}
}
