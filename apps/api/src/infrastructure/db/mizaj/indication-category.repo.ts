import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type NonMedicalIndicationType,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IIndicationCategory } from "../../entity/interfaces/diagnosis/indication-category.interface.js";
import type { UpdateIndicationCategory } from "../../entity/types/diagnosis/indication-category.type.js";

@injectable()
export class IndicationCategoryRepository implements IIndicationCategory {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.indicationCategory.findMany();
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get indication categories from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting indication categories",
			);
		}
	}

	async getOne(id: string) {
		try {
			const indicationCategory =
				await this.prisma.indicationCategory.findUnique({
					where: { id },
				});

			return indicationCategory;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get indication category from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting indication category",
			);
		}
	}

	async update(id: string, data: UpdateIndicationCategory) {
		try {
			// Pastikan details tidak null jika disediakan
			const updateData = {
				...data,
				details: data.details === null ? "" : data.details,
			};

			const updatedIndicationCategory =
				await this.prisma.indicationCategory.update({
					where: { id },
					data: updateData,
				});

			return updatedIndicationCategory;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError(
						`Indication category with id ${id} not found`,
					);
				}
				throw new DBError("Failed to update indication category in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating indication category",
			);
		}
	}

	async getByType(type: NonMedicalIndicationType) {
		try {
			const indicationCategory = await this.prisma.indicationCategory.findFirst(
				{
					where: { type },
				},
			);

			if (!indicationCategory) {
				throw new NotFoundError(
					`IndicationCategory with type ${type} not found`,
				);
			}

			return indicationCategory;
		} catch (error) {
			console.error(`${this.constructor.name}.getByType failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve indication category from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving indication category",
			);
		}
	}
}
