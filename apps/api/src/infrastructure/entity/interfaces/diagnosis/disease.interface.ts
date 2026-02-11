import type { Disease } from "../../../../../generated/prisma/client.js";
import type {
	CreateDisease,
	UpdateDisease,
} from "../../types/diagnosis/disease.type.js";

export interface IDisease {
	// Standard methods (extensible later)
	getAll: () => Promise<Disease[]>;
	getAllWithFormCount: () => Promise<
		{ id: string; name: string; formCount: number; formulaCount?: number }[]
	>;
	getOne: (id: string) => Promise<Disease | null>;
	create: (data: CreateDisease) => Promise<Disease>;
	getOneByName: (name: string) => Promise<Disease | null>;
	update: (id: string, data: UpdateDisease) => Promise<Disease>;
	delete: (id: string) => Promise<void>;
}
