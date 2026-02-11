import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type {
	CreateBatchPremiumClass,
	UpdateBatchPremiumClass,
} from "../../../entity/types/course/batch.type.js";

@injectable()
export class BatchPremiumClassRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.batchPremiumClass.findMany({
				orderBy: {
					createdAt: "asc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);

			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve batch premium classes from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving batch premium classes",
			);
		}
	}

	async getAllByPremiumClassId(premiumClassId: string) {
		try {
			const data = await this.prisma.batchPremiumClass.findMany({
				orderBy: {
					createdAt: "asc",
				},

				where: {
					premiumClassId,
				},

				include: {
					batch: true,
					transactionPremiumClass: true,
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
					"Failed to retrieve batch premium classes by premium class ID from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving batch premium classes",
			);
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.prisma.batchPremiumClass.findFirst({
				where: {
					id,
				},
				include: {
					batch: true,
					premiumClass: true,
				},
			});

			if (!data) {
				throw new NotFoundError("Batch Premium Class not found");
			}

			return data;
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw error;
			}

			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve batch premium class from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving batch premium class",
			);
		}
	}

	async create(data: CreateBatchPremiumClass) {
		try {
			const createData = await this.prisma.batchPremiumClass.create({
				data,
			});
			return createData;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);

			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Batch premium class already exists");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid batch ID or premium class ID provided");
				}
				throw new DBError("Failed to create batch premium class in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating batch premium class",
			);
		}
	}

	async update(id: string, data: UpdateBatchPremiumClass) {
		try {
			const updatedData = await this.prisma.batchPremiumClass.update({
				where: {
					id,
				},
				data,
			});

			return updatedData;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);

			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Batch premium class not found");
				}
				throw new DBError("Failed to update batch premium class in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating batch premium class",
			);
		}
	}

	async delete(id: string) {
		try {
			// 1. Ambil batchId dulu sebelum hapus
			const batchPremium = await this.prisma.batchPremiumClass.findUnique({
				where: { id },
				select: { batchId: true },
			});

			if (!batchPremium) {
				throw new DBError("Data batch premium tidak ditemukan.");
			}

			// 2. Cek apakah ada PremiumClassAccess
			const hasAccess = await this.prisma.premiumClassAccess.findFirst({
				where: { batchPremiumClassId: id },
			});

			if (hasAccess) {
				throw new DBError(
					"Batch ini memiliki akses aktif dan tidak dapat dihapus.",
				);
			}

			// 3. Cek apakah ada transaksi yang sudah PAID
			const hasTransaction =
				await this.prisma.transactionPremiumClass.findFirst({
					where: { batchPremiumClassId: id },
				});

			if (hasTransaction) {
				throw new DBError(
					"Batch ini memiliki transaksi yang tercatat dan tidak dapat dihapus.",
				);
			}

			// 4. Hapus batchPremiumClass
			await this.prisma.batchPremiumClass.delete({
				where: { id },
			});

			// 5. Cek apakah batch masih dipakai oleh batchPremiumClass lain
			const related = await this.prisma.batchPremiumClass.findMany({
				where: { batchId: batchPremium.batchId },
			});

			if (related.length === 0) {
				// Hapus batch jika sudah tidak dipakai
				await this.prisma.batch.delete({
					where: { id: batchPremium.batchId },
				});
			}
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);

			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Batch premium class not found");
				}
				throw new DBError("Failed to delete batch premium class from database");
			}

			throw new DBError(
				"Unexpected error occurred while deleting batch premium class",
			);
		}
	}

	async toggleActive(premiumClassId: string, data: { isActive: boolean }) {
		try {
			await this.prisma.batchPremiumClass.updateMany({
				where: { premiumClassId },
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.toggleActive failed:`, error);

			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Batch premium class not found");
				}
				throw new DBError(
					"Failed to toggle batch premium class status in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while toggling batch premium class status",
			);
		}
	}

	async checkAccess(userId: string, batchPremiumClassId: string) {
		try {
			const data = await this.prisma.premiumClassAccess.findFirst({
				where: {
					userId,
					batchPremiumClassId,
				},
			});

			return !!data;
		} catch (error) {
			console.error(`${this.constructor.name}.checkAccess failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to check batch premium class access from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while checking batch premium class access",
			);
		}
	}
}
