import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IDisease } from "../../entity/interfaces/diagnosis/disease.interface.js";
import type {
	CreateDisease,
	UpdateDisease,
} from "../../entity/types/diagnosis/disease.type.js";

@injectable()
export class DiseaseRepository implements IDisease {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.disease.findMany({
				orderBy: { name: "asc" },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve diseases from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving diseases from database",
			);
		}
	}

	async getAllWithFormCount() {
		try {
			const rows = await this.prisma.disease.findMany({
				orderBy: { name: "asc" },
				select: {
					id: true,
					name: true,
					_count: { select: { forms: true, formulas: true } },
				},
			});

			return rows.map((r) => ({
				id: r.id,
				name: r.name,
				formCount: r._count.forms,
				formulaCount: r._count.formulas,
			}));
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllWithFormCount failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve diseases with count from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while retrieving diseases with count from database",
			);
		}
	}

	async getOne(id: string) {
		try {
			return await this.prisma.disease.findUnique({
				where: { id },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve disease from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving a disease from database",
			);
		}
	}

	async getOneByName(name: string) {
		try {
			return await this.prisma.disease.findUnique({
				where: { name },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getOneByName failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve disease by name from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving a disease by name",
			);
		}
	}

	async create(data: CreateDisease) {
		try {
			const newDisease = await this.prisma.disease.create({
				data: { name: data.name },
			});
			return newDisease;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				// Unique constraint violation on name
				if (error.code === "P2002") {
					throw new DBError("Disease with this name already exists");
				}
				throw new DBError("Failed to create disease in database");
			}
			throw new DBError("Unexpected error occurred while creating disease");
		}
	}

	async update(id: string, data: UpdateDisease) {
		try {
			const updated = await this.prisma.disease.update({
				where: { id },
				data: {
					name: data.name ?? undefined,
				},
			});
			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Disease not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Disease with this name already exists");
				}
				throw new DBError("Failed to update disease in database");
			}
			throw new DBError("Unexpected error occurred while updating disease");
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.disease.delete({ where: { id } });
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Disease not found");
				}
				throw new DBError("Failed to delete disease from database");
			}
			throw new DBError("Unexpected error occurred while deleting disease");
		}
	}
}
