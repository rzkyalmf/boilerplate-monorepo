import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type {
	CreateTransactionPremiumClass,
	TransactionPremiumClassFilters,
	UpdateTransactionPremiumClass,
} from "../../entity/types/transaction/transaction.type.js";

@injectable()
export class TransactionPremiumClassRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll(filters: TransactionPremiumClassFilters) {
		const { userId, batchPremiumClassId } = filters;

		try {
			const data = await this.prisma.transactionPremiumClass.findMany({
				where: {
					paymentStatus: "PAID",
					...(userId && { userId }),
					...(batchPremiumClassId && { batchPremiumClassId }),
				},
				include: {
					user: true,
					batchPremiumClass: {
						include: {
							premiumClassAccess: true,
							premiumClass: true,
							batch: true,
						},
					},
				},
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve transaction premium classes from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving transaction premium classes",
			);
		}
	}

	async getAllByPremiumClassId(premiumClassId: string) {
		try {
			const data = await this.prisma.transactionPremiumClass.findMany({
				where: {
					paymentStatus: "PAID",
					batchPremiumClass: {
						is: {
							premiumClassId,
						},
					},
				},
				include: {
					user: true,
					batchPremiumClass: {
						include: {
							premiumClassAccess: true,
							premiumClass: true,
							batch: true,
						},
					},
				},
			});

			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByPremiumClassId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve transaction premium classes from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving transaction premium classes",
			);
		}
	}

	async getAllByUserAndPremiumClassId(userId: string, premiumClassId: string) {
		try {
			const data = await this.prisma.transactionPremiumClass.findMany({
				where: {
					paymentStatus: "PAID",
					userId,
					batchPremiumClass: {
						is: {
							premiumClassId,
						},
					},
				},
				include: {
					user: true,
					batchPremiumClass: {
						include: {
							premiumClassAccess: true,
							premiumClass: true,
							batch: true,
						},
					},
				},
			});

			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByUserAndPremiumClassId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve transaction premium classes from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving transaction premium classes",
			);
		}
	}

	async getOne(idOrMayarTransactionId: string) {
		try {
			const data = await this.prisma.transactionPremiumClass.findFirst({
				where: {
					OR: [
						{
							id: idOrMayarTransactionId,
						},
						{
							mayarTransactionId: idOrMayarTransactionId,
						},
					],
				},
			});

			if (!data) {
				throw new NotFoundError("Transaction not found");
			}

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve transaction premium class from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving transaction premium class",
			);
		}
	}

	async getOneWithRelations(id: string) {
		try {
			const data = await this.prisma.transactionPremiumClass.findFirst({
				where: {
					id,
				},
				include: {
					user: true,
					batchPremiumClass: {
						include: {
							premiumClass: true,
							batch: true,
							premiumClassAccess: true,
						},
					},
				},
			});

			if (!data) {
				throw new NotFoundError("Transaction not found");
			}

			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getOneWithRelations failed:`,
				error,
			);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve transaction premium class from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving transaction premium class",
			);
		}
	}

	async create(data: CreateTransactionPremiumClass) {
		try {
			const newData = await this.prisma.transactionPremiumClass.create({
				data,
			});

			return newData;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Transaction premium class already exists");
				}
				if (error.code === "P2003") {
					throw new DBError(
						"Invalid transaction ID or premium class ID provided",
					);
				}
				throw new DBError(
					"Failed to create transaction premium class in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while creating transaction premium class",
			);
		}
	}

	async update(id: string, data: UpdateTransactionPremiumClass) {
		try {
			const updateData = await this.prisma.transactionPremiumClass.update({
				where: {
					id,
				},
				data,
			});

			return updateData;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Transaction premium class not found");
				}
				throw new DBError(
					"Failed to update transaction premium class in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while updating transaction premium class",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.transactionPremiumClass.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Transaction premium class not found");
				}
				throw new DBError(
					"Failed to delete transaction premium class from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while deleting transaction premium class",
			);
		}
	}
}
