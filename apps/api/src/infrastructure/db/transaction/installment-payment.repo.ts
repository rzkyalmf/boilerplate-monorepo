import { inject, injectable } from "inversify";
import "reflect-metadata";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type {
	CreateInstallmentPayment,
	UpdateInstallmentPayment,
} from "../../entity/types/transaction/transaction.type.js";

@injectable()
export class InstallmentPaymentRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getOne(idOrMayarTransactionId: string) {
		try {
			const data = await this.prisma.installmentPayment.findFirst({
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
					"Failed to retrieve installment payment from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving installment payment",
			);
		}
	}

	async create(data: CreateInstallmentPayment) {
		try {
			const created = await this.prisma.installmentPayment.create({ data });
			return created;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Installment payment already exists");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid transaction ID provided");
				}
				throw new DBError("Failed to create installment payment in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating installment payment",
			);
		}
	}

	async findByMayarTransactionId(mayarTransactionId: string) {
		try {
			const payment = await this.prisma.installmentPayment.findFirst({
				where: {
					mayarTransactionId,
					paymentStatus: "UNPAID",
				},
			});

			if (!payment) {
				throw new NotFoundError("Installment payment not found");
			}

			return payment;
		} catch (error) {
			console.error(
				`${this.constructor.name}.findByMayarTransactionId failed:`,
				error,
			);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to find installment payment from database");
			}

			throw new DBError(
				"Unexpected error occurred while finding installment payment",
			);
		}
	}

	async update(id: string, data: UpdateInstallmentPayment) {
		try {
			const updated = await this.prisma.installmentPayment.update({
				where: { id },
				data,
			});

			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Installment payment not found");
				}
				throw new DBError("Failed to update installment payment in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating installment payment",
			);
		}
	}
}
