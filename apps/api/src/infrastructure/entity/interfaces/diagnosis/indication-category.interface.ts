import type {
	IndicationCategory,
	NonMedicalIndicationType,
} from "../../../../../generated/prisma/client.js";
import type { UpdateIndicationCategory } from "../../types/diagnosis/indication-category.type.js";

export interface IIndicationCategory {
	// Metode standar CRUD
	getAll: () => Promise<IndicationCategory[]>;
	getOne: (id: string) => Promise<IndicationCategory | null>;
	update: (
		id: string,
		data: UpdateIndicationCategory,
	) => Promise<IndicationCategory>;

	// Metode khusus
	getByType: (
		type: NonMedicalIndicationType,
	) => Promise<IndicationCategory | null>;
}
