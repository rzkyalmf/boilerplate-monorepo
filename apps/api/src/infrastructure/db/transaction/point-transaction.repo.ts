import { inject, injectable } from "inversify";
import "reflect-metadata";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IPointTransaction } from "../../entity/interfaces/transaction/transaction.interface.js";
import type {
	CreatePointTransaction,
	UpdatePointTransaction,
} from "../../entity/types/transaction/transaction.type.js";

@injectable()
export class PointTransactionRepository implements IPointTransaction {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async create(data: CreatePointTransaction) {
		try {
			const newData = await this.prisma.pointTransaction.create({
				data,
			});
			return newData;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2003") {
					throw new DBError("Invalid user ID provided");
				}
				throw new DBError("Failed to create point transaction in database");
			}
			throw new DBError(
				"Unexpected error occurred while creating point transaction",
			);
		}
	}

	async update(id: string, data: UpdatePointTransaction) {
		try {
			const updated = await this.prisma.pointTransaction.update({
				where: { id },
				data,
			});
			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Point transaction not found");
				}
				throw new DBError("Failed to update point transaction in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating point transaction",
			);
		}
	}

	async getAllByUserId(userId: string) {
		try {
			const data = await this.prisma.pointTransaction.findMany({
				where: { userId },
				orderBy: { createdAt: "desc" },
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve point transactions from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while retrieving point transactions",
			);
		}
	}

	async findByMayarTransactionId(mayarTransactionId: string) {
		try {
			const data = await this.prisma.pointTransaction.findUnique({
				where: { mayarTransactionId },
			});
			if (!data) {
				throw new NotFoundError("Point transaction not found");
			}
			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.findByMayarTransactionId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve point transaction by Mayar ID");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving point transaction by Mayar ID",
			);
		}
	}

	async getAllByCode(code: string) {
		try {
			const data = await this.prisma.pointTransaction.findMany({
				where: { code },
				orderBy: { createdAt: "desc" },
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByCode failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve point transactions by code from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while retrieving point transactions by code",
			);
		}
	}
}
