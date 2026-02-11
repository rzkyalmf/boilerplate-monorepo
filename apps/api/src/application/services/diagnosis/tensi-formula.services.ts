import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { ITensiFormula } from "../../../infrastructure/entity/interfaces/diagnosis/tensi-formula.interface.js";
import type {
	CreateTensiFormula,
	UpdateTensiFormula,
} from "../../../infrastructure/entity/types/diagnosis/tensi-formula.type.js";
import { TensiFormulaDTO } from "../../dtos/diagnosis/tensi-formula.dto.js";

@injectable()
export class TensiFormulaServices {
	constructor(
		@inject(TYPES.tensiFormulaRepo) private tensiFormulaRepo: ITensiFormula,
	) {}

	async getAllTensiFormulas() {
		try {
			const formulas = await this.tensiFormulaRepo.getAll();
			return TensiFormulaDTO.forListMany(formulas);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getTensiFormulaById(id: string) {
		try {
			const formula = await this.tensiFormulaRepo.getOne(id);

			if (!formula) {
				throw new NotFoundError(`Tensi formula with id ${id} not found`);
			}

			return new TensiFormulaDTO(formula).forDetail();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async createTensiFormula(data: CreateTensiFormula) {
		try {
			const newFormula = await this.tensiFormulaRepo.create(data);
			return new TensiFormulaDTO(newFormula).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async updateTensiFormula(id: string, data: UpdateTensiFormula) {
		try {
			const updatedFormula = await this.tensiFormulaRepo.update(id, data);
			return new TensiFormulaDTO(updatedFormula).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async deleteTensiFormula(id: string) {
		try {
			await this.tensiFormulaRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
