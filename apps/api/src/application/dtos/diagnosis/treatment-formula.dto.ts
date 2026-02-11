import type { Disease } from "../../../../generated/prisma/client.js";

type TreatmentFormulaShape = {
	id: string;
	name: string;
	description?: string | null;
	diseases?: Disease[];
};

export class TreatmentFormulaDTO {
	private formula: TreatmentFormulaShape;

	constructor(formula: TreatmentFormulaShape) {
		this.formula = formula;
	}

	forApiResponse() {
		return {
			id: this.formula.id,
			name: this.formula.name,
			description: this.formula.description ?? null,
			diseases: (this.formula.diseases ?? []).map((d: Disease) => ({
				id: d.id,
				name: d.name,
			})),
		};
	}

	static forListMany(
		formulas: (TreatmentFormulaShape & { diseases: Disease[] })[],
	) {
		return formulas.map((f) => new TreatmentFormulaDTO(f).forApiResponse());
	}

	static forOne(
		formula: (TreatmentFormulaShape & { diseases: Disease[] }) | null,
	) {
		if (!formula) return null;
		return new TreatmentFormulaDTO(formula).forApiResponse();
	}
}
