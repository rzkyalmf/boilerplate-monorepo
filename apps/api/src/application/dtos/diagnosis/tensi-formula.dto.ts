import type { TensiFormula } from "../../../../generated/prisma/client.js";

export class TensiFormulaDTO {
	private formula: TensiFormula;

	constructor(formula: TensiFormula) {
		this.formula = formula;
	}

	/**
	 * Format untuk response API yang akan dikonsumsi frontend
	 */
	forApiResponse() {
		return {
			id: this.formula.id,
			name: this.formula.name,
			description: this.formula.description,
			ageCategory: this.formula.ageCategory,

			// Range tensi sistolik
			sistolikMin: this.formula.sistolikMin,
			sistolikMax: this.formula.sistolikMax,

			// Range tensi diastolik
			diastolikMin: this.formula.diastolikMin,
			diastolikMax: this.formula.diastolikMax,

			// Range detak jantung
			heartRateMin: this.formula.heartRateMin,
			heartRateMax: this.formula.heartRateMax,

			// Range saturasi oksigen
			oxygenSaturationMin: this.formula.oxygenSaturationMin,
			oxygenSaturationMax: this.formula.oxygenSaturationMax,
		};
	}

	/**
	 * Format untuk list data
	 */
	forList() {
		return this.forApiResponse();
	}

	/**
	 * Format untuk detail data
	 */
	forDetail() {
		return this.forApiResponse();
	}

	/**
	 * Static method untuk memformat array TensiFormula
	 */
	static forListMany(formulas: TensiFormula[]) {
		return formulas.map((formula) => new TensiFormulaDTO(formula).forList());
	}
}
