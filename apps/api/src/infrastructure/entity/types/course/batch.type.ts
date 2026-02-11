import type {
	Batch,
	BatchPremiumClass,
	Prisma,
} from "../../../../../generated/prisma/client.js";

// Type Batch
export type CreateBatch = Omit<Batch, "id" | "createdAt">;
export type UpdateBatch = Partial<Batch>;
export type CreateBatchPremiumClass = Omit<
	BatchPremiumClass,
	"id" | "isActive" | "createdAt"
>;
export type UpdateBatchPremiumClass = Partial<BatchPremiumClass>;
export type BatchPremiumClassWithRelations =
	Prisma.BatchPremiumClassGetPayload<{
		include: { premiumClass: true; batch: true };
	}>;
