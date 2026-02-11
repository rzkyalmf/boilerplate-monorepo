import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IEbookPurchase } from "../../entity/interfaces/ebook/ebook-purchase.interface.js";
import type {
	CreateEbookPurchase,
	EbookPurchaseFilters,
	UpdateEbookPurchase,
} from "../../entity/types/ebook/ebook-purchase.type.js";

@injectable()
export class EbookPurchaseRepository implements IEbookPurchase {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll(filters?: EbookPurchaseFilters) {
		try {
			const data = await this.prisma.ebookPurchase.findMany({
				where: {
					...(filters?.userId && { userId: filters.userId }),
					...(filters?.ebookId && { ebookId: filters.ebookId }),
					...(filters?.status && { status: filters.status }),
				},
				include: {
					user: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
					ebook: {
						select: {
							id: true,
							title: true,
							slug: true,
							price: true,
							code: true,
							author: true,
							pages: true,
							publishYear: true,
						},
					},
					reviewedBy: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve ebook purchases from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving ebook purchases",
			);
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.prisma.ebookPurchase.findFirst({
				where: { id },
				include: {
					user: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
					ebook: {
						select: {
							id: true,
							title: true,
							slug: true,
							price: true,
							code: true,
							author: true,
							pages: true,
							publishYear: true,
						},
					},
					reviewedBy: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
				},
			});

			if (!data) {
				throw new NotFoundError("Ebook purchase not found");
			}

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve ebook purchase from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving ebook purchase",
			);
		}
	}

	async create(data: CreateEbookPurchase) {
		try {
			const purchase = await this.prisma.ebookPurchase.create({
				data: {
					userId: data.userId,
					ebookId: data.ebookId,
					status: data.status ?? "PENDING",
					amount: data.amount,
					paymentProofPath: data.paymentProofPath,
				},
			});

			return purchase;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create ebook purchase in database");
			}
			throw new DBError(
				"Unexpected error occurred while creating ebook purchase",
			);
		}
	}

	async update(id: string, data: UpdateEbookPurchase) {
		try {
			const purchase = await this.prisma.ebookPurchase.update({
				where: { id },
				data,
			});
			return purchase;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Ebook purchase not found");
				}
				throw new DBError("Failed to update ebook purchase in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating ebook purchase",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.ebookPurchase.delete({ where: { id } });
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Ebook purchase not found");
				}
				throw new DBError("Failed to delete ebook purchase from database");
			}
			throw new DBError(
				"Unexpected error occurred while deleting ebook purchase",
			);
		}
	}
}
