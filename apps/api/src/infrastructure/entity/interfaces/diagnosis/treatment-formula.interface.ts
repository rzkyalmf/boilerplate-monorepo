import type { Disease } from "../../../../../generated/prisma/client.js";
import type {
	CreateTreatmentFormula,
	UpdateTreatmentFormula,
} from "../../types/diagnosis/treatment-formula.type.js";

type TreatmentFormulaShape = {
	id: string;
	name: string;
	description?: string | null;
	diseases?: Disease[];
};

export interface ITreatmentFormula {
	getAll: () => Promise<(TreatmentFormulaShape & { diseases: Disease[] })[]>;
	getOne: (
		id: string,
	) => Promise<(TreatmentFormulaShape & { diseases: Disease[] }) | null>;
	// Ambil formulas berdasarkan formId (otomatis baca disease dari form)
	getByFormId: (
		formId: string,
	) => Promise<(TreatmentFormulaShape & { diseases: Disease[] })[]>;
	create: (data: CreateTreatmentFormula) => Promise<TreatmentFormulaShape>;
	update: (
		id: string,
		data: UpdateTreatmentFormula,
	) => Promise<TreatmentFormulaShape>;
	delete: (id: string) => Promise<void>;
}
