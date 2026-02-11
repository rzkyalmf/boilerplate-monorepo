import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type MizajCategory,
	type MizajType,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IMizajCategory } from "../../entity/interfaces/diagnosis/mizaj-category.interface.js";
import type { UpdateMizajCategory } from "../../entity/types/diagnosis/mizaj-category.type.js";

@injectable()
export class MizajCategoryRepository implements IMizajCategory {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll(): Promise<MizajCategory[]> {
		try {
			return await this.prisma.mizajCategory.findMany();
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get mizaj categories from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting mizaj categories",
			);
		}
	}

	async getOne(id: string): Promise<MizajCategory | null> {
		try {
			const mizajCategory = await this.prisma.mizajCategory.findUnique({
				where: { id },
			});

			return mizajCategory;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get mizaj category from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting mizaj category",
			);
		}
	}

	async update(id: string, data: UpdateMizajCategory): Promise<MizajCategory> {
		try {
			// Konversi null menjadi string kosong untuk details jika null
			const processedData = {
				...data,
				details: data.details === null ? "" : data.details,
			};

			return await this.prisma.mizajCategory.update({
				where: { id },
				data: processedData,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError(`Mizaj category with id ${id} not found`);
				}
				throw new DBError("Failed to update mizaj category in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating mizaj category",
			);
		}
	}

	async getByType(type: MizajType): Promise<MizajCategory | null> {
		try {
			const mizajCategory = await this.prisma.mizajCategory.findFirst({
				where: { type },
			});

			return mizajCategory;
		} catch (error) {
			console.error(`${this.constructor.name}.getByType failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve mizaj category from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving mizaj category",
			);
		}
	}
}
