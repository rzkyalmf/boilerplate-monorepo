import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { ITreatmentFormula } from "../../../infrastructure/entity/interfaces/diagnosis/treatment-formula.interface.js";
import type {
	CreateTreatmentFormula,
	UpdateTreatmentFormula,
} from "../../../infrastructure/entity/types/diagnosis/treatment-formula.type.js";
import { TreatmentFormulaDTO } from "../../dtos/diagnosis/treatment-formula.dto.js";

@injectable()
export class TreatmentFormulaServices {
	constructor(
		@inject(TYPES.treatmentFormulaRepo) private repo: ITreatmentFormula,
	) {}

	async getAllFormulas() {
		try {
			const rows = await this.repo.getAll();
			return TreatmentFormulaDTO.forListMany(rows);
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async getFormulasByFormId(formId: string) {
		try {
			const rows = await this.repo.getByFormId(formId);
			return TreatmentFormulaDTO.forListMany(rows);
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async getFormulaById(id: string) {
		try {
			const row = await this.repo.getOne(id);
			if (!row) throw new NotFoundError("Treatment formula not found");
			return TreatmentFormulaDTO.forOne(row);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError)
				throw error;
			throw error;
		}
	}

	async createFormula(data: CreateTreatmentFormula) {
		try {
			const created = await this.repo.create(data);
			// Ambil kembali dengan relasi untuk response lengkap
			const row = await this.repo.getOne(created.id);
			return TreatmentFormulaDTO.forOne(row);
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async updateFormula(id: string, data: UpdateTreatmentFormula) {
		try {
			await this.repo.update(id, data);
			const row = await this.repo.getOne(id);
			return TreatmentFormulaDTO.forOne(row);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError)
				throw error;
			throw error;
		}
	}

	async deleteFormula(id: string) {
		try {
			await this.repo.delete(id);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError)
				throw error;
			throw error;
		}
	}
}
