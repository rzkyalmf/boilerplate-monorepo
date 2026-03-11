import type {
	InstallmentPayment,
	PointTransaction,
	Prisma,
	TransactionPremiumClass,
} from "../../../../../generated/prisma/client.js";

// Type Transaction
export type CreateTransactionPremiumClass = Pick<
	TransactionPremiumClass,
	| "userId"
	| "amount"
	| "paymentPlan"
	| "batchPremiumClassId"
	| "paymentLink"
	| "mayarTransactionId"
> & {
	installmentPerMonth?: number;
	referredByAffiliateId?: string;
	installmentDueDate?: Date;
	installmentMonths?: number;
	installmentPaidCount?: number;
	isFullyPaid?: boolean;
};
export type UpdateTransactionPremiumClass = Partial<TransactionPremiumClass>;

export type TransactionPremiumClassWithRelations =
	Prisma.TransactionPremiumClassGetPayload<{
		include: {
			user: true;
			batchPremiumClass: {
				include: {
					premiumClass: true;
					batch: true;
					premiumClassAccess: true;
				};
			};
		};
	}>;

// Filter options for getAll method
export interface TransactionPremiumClassFilters {
	userId?: string;
	batchPremiumClassId?: string;
}

export type CreateInstallmentPayment = Omit<
	InstallmentPayment,
	"id" | "createdAt" | "paymentStatus"
>;
export type UpdateInstallmentPayment = Partial<InstallmentPayment>;

// Point Transaction types
export type CreatePointTransaction = Omit<PointTransaction, "id" | "createdAt">;

export type UpdatePointTransaction = Partial<PointTransaction>;
