import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type freeMizajAccess,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IFreeMizajAccess } from "../../entity/interfaces/diagnosis/free-mizaj-access.interface.js";

@injectable()
export class FreeMizajAccessRepository implements IFreeMizajAccess {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getByCode(code: string): Promise<freeMizajAccess | null> {
		try {
			return await this.prisma.freeMizajAccess.findUnique({ where: { code } });
		} catch (error) {
			console.error(`${this.constructor.name}.getByCode failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get Free Mizaj Access from database");
			}
			throw new DBError(
				"Unexpected error occurred while getting Free Mizaj Access",
			);
		}
	}

	async getAllByUserId(
		userId: string,
		page = 1,
		limit = 10,
	): Promise<{ data: freeMizajAccess[]; total: number }> {
		try {
			const skip = (page - 1) * limit;

			const [data, total] = await this.prisma.$transaction([
				this.prisma.freeMizajAccess.findMany({
					where: { userId },
					orderBy: { createdAt: "desc" },
					take: limit,
					skip: skip,
				}),
				this.prisma.freeMizajAccess.count({
					where: { userId },
				}),
			]);

			return { data, total };
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get Free Mizaj Access list from database");
			}
			throw new DBError(
				"Unexpected error occurred while getting Free Mizaj Access list",
			);
		}
	}

	async updateActiveByCode(
		code: string,
		isActive: boolean,
	): Promise<freeMizajAccess> {
		try {
			return await this.prisma.freeMizajAccess.update({
				where: { code },
				data: { isActive },
			});
		} catch (error) {
			console.error(
				`${this.constructor.name}.updateActiveByCode failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new DBError("Kode Free Mizaj tidak ditemukan");
				}
				throw new DBError("Failed to update Free Mizaj Access in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating Free Mizaj Access",
			);
		}
	}

	// Update only points field of freeMizajAccess
	async updatePoints(id: string, points: number): Promise<freeMizajAccess> {
		try {
			return await this.prisma.freeMizajAccess.update({
				where: { id },
				data: { points },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.updatePoints failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to update Free Mizaj Access in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating Free Mizaj Access",
			);
		}
	}

	// Create new freeMizajAccess record
	async create(data: {
		code: string;
		userId: string;
		points: number;
		isActive: boolean;
	}): Promise<freeMizajAccess> {
		try {
			return await this.prisma.freeMizajAccess.create({
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Kode Free Mizaj sudah digunakan");
				}
				if (error.code === "P2003") {
					throw new DBError("User ID tidak valid");
				}
				throw new DBError("Failed to create Free Mizaj Access in database");
			}
			throw new DBError(
				"Unexpected error occurred while creating Free Mizaj Access",
			);
		}
	}
}
