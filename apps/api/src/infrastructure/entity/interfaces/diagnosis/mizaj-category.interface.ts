import type {
	MizajCategory,
	MizajType,
} from "../../../../../generated/prisma/client.js";
import type { UpdateMizajCategory } from "../../types/diagnosis/mizaj-category.type.js";

export interface IMizajCategory {
	// Metode standar CRUD
	getAll: () => Promise<MizajCategory[]>;
	getOne: (id: string) => Promise<MizajCategory | null>;
	update: (id: string, data: UpdateMizajCategory) => Promise<MizajCategory>;

	// Metode khusus
	getByType: (type: MizajType) => Promise<MizajCategory | null>;
}
