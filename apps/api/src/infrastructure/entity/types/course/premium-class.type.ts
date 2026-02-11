import type {
	PremiumClass,
	PremiumClassAccess,
} from "../../../../../generated/prisma/client.js";

// Type Premium Class
export type CreatePremiumClass = Omit<PremiumClass, "id" | "createdAt">;
export type UpdatePremiumClass = Partial<PremiumClass>;

export type CreatePremiumClassAccess = Omit<
	PremiumClassAccess,
	"id" | "createdAt"
>;
export type UpdatePremiumClassAccess = Partial<PremiumClassAccess>;
