import type {
	Batch,
	BatchPremiumClass,
} from "../../../../../generated/prisma/client.js";
import type {
	BatchPremiumClassWithRelations,
	CreateBatch,
	CreateBatchPremiumClass,
	UpdateBatch,
	UpdateBatchPremiumClass,
} from "../../types/course/batch.type.js";

// Interface Batch
export interface IBatch {
	getAll: () => Promise<Batch[]>;
	getOne: (id: string) => Promise<Batch>;
	create: (data: CreateBatch) => Promise<Batch>;
	update: (id: string, data: UpdateBatch) => Promise<Batch>;
	delete: (id: string) => Promise<void>;
}

export interface IBatchPremiumClass {
	getAll: () => Promise<BatchPremiumClass[]>;
	getAllByPremiumClassId: (
		premiumClassId: string,
	) => Promise<BatchPremiumClass[]>;

	getOne: (id: string) => Promise<BatchPremiumClassWithRelations>;
	create: (data: CreateBatchPremiumClass) => Promise<BatchPremiumClass>;
	update: (
		id: string,
		data: UpdateBatchPremiumClass,
	) => Promise<BatchPremiumClass>;
	delete: (id: string) => Promise<void>;

	toggleActive: (
		id: string,
		data: UpdateBatchPremiumClass,
	) => Promise<BatchPremiumClass>;
}
