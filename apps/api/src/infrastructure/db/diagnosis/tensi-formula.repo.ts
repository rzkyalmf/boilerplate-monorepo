import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type {
	FindMatchingFormulaData,
	ITensiFormula,
} from "../../entity/interfaces/diagnosis/tensi-formula.interface.js";
import type {
	CreateTensiFormula,
	UpdateTensiFormula,
} from "../../entity/types/diagnosis/tensi-formula.type.js";

@injectable()
export class TensiFormulaRepository implements ITensiFormula {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.tensiFormula.findMany();
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get tensi formulas from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting tensi formulas",
			);
		}
	}

	async getOne(id: string) {
		try {
			const tensiFormula = await this.prisma.tensiFormula.findUnique({
				where: { id },
			});

			return tensiFormula;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get tensi formula from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting tensi formula",
			);
		}
	}

	async create(data: CreateTensiFormula) {
		try {
			const newTensiFormula = await this.prisma.tensiFormula.create({
				data,
			});

			return newTensiFormula;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create tensi formula in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating tensi formula",
			);
		}
	}

	async update(id: string, data: UpdateTensiFormula) {
		try {
			const updatedTensiFormula = await this.prisma.tensiFormula.update({
				where: { id },
				data,
			});

			return updatedTensiFormula;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new DBError(`Tensi formula with id ${id} not found`);
				}
				throw new DBError("Failed to update tensi formula in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating tensi formula",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.tensiFormula.delete({
				where: { id },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new DBError(`Tensi formula with id ${id} not found`);
				}
				throw new DBError("Failed to delete tensi formula from database");
			}

			throw new DBError(
				"Unexpected error occurred while deleting tensi formula",
			);
		}
	}

	async findMatchingFormula(data: FindMatchingFormulaData) {
		try {
			return await this.prisma.tensiFormula.findFirst({
				where: {
					// Simple range checks
					sistolikMin: { lte: data.sistolik || undefined },
					sistolikMax: { gte: data.sistolik || undefined },
					diastolikMin: { lte: data.diastolik || undefined },
					diastolikMax: { gte: data.diastolik || undefined },
					heartRateMin: { lte: data.heartRate || undefined },
					heartRateMax: { gte: data.heartRate || undefined },
					oxygenSaturationMin: { lte: data.oxygenSaturation || undefined },
					oxygenSaturationMax: { gte: data.oxygenSaturation || undefined },
				},
			});
		} catch (error) {
			console.error(
				`${this.constructor.name}.findMatchingFormula failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to find matching tensi formula in database");
			}

			throw new DBError(
				"Unexpected error occurred while finding matching tensi formula",
			);
		}
	}
}
