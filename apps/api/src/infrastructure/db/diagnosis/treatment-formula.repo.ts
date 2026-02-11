import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { ITreatmentFormula } from "../../entity/interfaces/diagnosis/treatment-formula.interface.js";
import type {
	CreateTreatmentFormula,
	UpdateTreatmentFormula,
} from "../../entity/types/diagnosis/treatment-formula.type.js";

@injectable()
export class TreatmentFormulaRepository implements ITreatmentFormula {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.treatmentFormula.findMany({
				include: { diseases: true },
				orderBy: { name: "asc" },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve treatment formulas from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while retrieving treatment formulas from database",
			);
		}
	}

	async getOne(id: string) {
		try {
			return await this.prisma.treatmentFormula.findUnique({
				where: { id },
				include: { diseases: true },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve treatment formula from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving treatment formula from database",
			);
		}
	}

	async getByFormId(formId: string) {
		try {
			if (!formId || formId.trim().length === 0) {
				return [];
			}

			// Ambil disease IDs dari form; jika tidak ketemu sebagai id, coba sebagai slug hasil diagnosis
			let diseaseIds: string[] = [];

			const formById = await this.prisma.diagnosisForm.findUnique({
				where: { id: formId },
				select: { diseases: { select: { id: true } } },
			});

			if (formById?.diseases?.length) {
				diseaseIds = formById.diseases.map((d) => d.id);
			} else {
				// Coba treat input sebagai slug dari MizajDiagnosisResult
				const diagnosis = await this.prisma.mizajDiagnosisResult.findUnique({
					where: { slug: formId },
					select: { formId: true },
				});

				if (diagnosis?.formId) {
					const formBySlug = await this.prisma.diagnosisForm.findUnique({
						where: { id: diagnosis.formId },
						select: { diseases: { select: { id: true } } },
					});
					if (formBySlug?.diseases?.length) {
						diseaseIds = formBySlug.diseases.map((d) => d.id);
					}
				}
			}

			if (!diseaseIds.length) {
				return [];
			}

			return await this.prisma.treatmentFormula.findMany({
				where: {
					diseases: {
						some: { id: { in: diseaseIds } },
					},
				},
				include: { diseases: true },
				orderBy: { name: "asc" },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getByFormId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve treatment formulas by formId from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while retrieving treatment formulas by formId",
			);
		}
	}

	async create(data: CreateTreatmentFormula) {
		try {
			const created = await this.prisma.treatmentFormula.create({
				data: {
					name: data.name,
					description: data.description ?? undefined,
					diseases:
						data.diseaseIds && data.diseaseIds.length > 0
							? { connect: data.diseaseIds.map((id) => ({ id })) }
							: undefined,
				},
			});
			return created;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2003") {
					throw new DBError("Invalid diseaseIds provided for relation");
				}
				throw new DBError("Failed to create treatment formula in database");
			}
			throw new DBError(
				"Unexpected error occurred while creating treatment formula",
			);
		}
	}

	async update(id: string, data: UpdateTreatmentFormula) {
		try {
			const updated = await this.prisma.treatmentFormula.update({
				where: { id },
				data: {
					name: data.name ?? undefined,
					description: data.description ?? undefined,
					diseases: data.diseaseIds
						? { set: data.diseaseIds.map((dId) => ({ id: dId })) }
						: undefined,
				},
			});
			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Treatment formula not found");
				}
				if (error.code === "P2003") {
					throw new DBError("Invalid diseaseIds provided for relation");
				}
				throw new DBError("Failed to update treatment formula in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating treatment formula",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.treatmentFormula.delete({ where: { id } });
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Treatment formula not found");
				}
				throw new DBError("Failed to delete treatment formula from database");
			}
			throw new DBError(
				"Unexpected error occurred while deleting treatment formula",
			);
		}
	}
}
