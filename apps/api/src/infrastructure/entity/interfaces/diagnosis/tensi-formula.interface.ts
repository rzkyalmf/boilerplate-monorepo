import type {
	TensiFormula,
	TensiResult,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateTensiFormula,
	UpdateTensiFormula,
} from "../../types/diagnosis/tensi-formula.type.js";

export type FindMatchingFormulaData = Pick<
	TensiResult,
	"sistolik" | "diastolik" | "heartRate" | "oxygenSaturation"
>;

export interface ITensiFormula {
	// Metode standar CRUD
	getAll: () => Promise<TensiFormula[]>;
	getOne: (id: string) => Promise<TensiFormula | null>;
	create: (data: CreateTensiFormula) => Promise<TensiFormula>;
	update: (id: string, data: UpdateTensiFormula) => Promise<TensiFormula>;
	delete: (id: string) => Promise<void>;

	// Metode khusus
	findMatchingFormula: (
		data: FindMatchingFormulaData,
	) => Promise<TensiFormula | null>;
}
