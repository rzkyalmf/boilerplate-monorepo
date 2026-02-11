import type {
	AffiliateCode,
	AffiliateCommission,
	TransactionPremiumClass,
	User,
} from "../../../../../generated/prisma/client.js";

// Type Affiliate Code
export type CreateAffiliateCode = Pick<
	AffiliateCode,
	| "userId"
	| "code"
	| "commissionType"
	| "commissionValue"
	| "commissionInstallmentValue"
>;
export type UpdateAffiliateCode = Partial<AffiliateCode>;

type AffiliateCommissionWithRelations = AffiliateCommission & {
	transaction: TransactionPremiumClass & {
		user: {
			name: string;
			email: string;
		};
		batchPremiumClass: {
			premiumClass: {
				title: string;
			};
		};
	};
};

export type AffiliateCodeWithRelations = AffiliateCode & {
	commissions?: AffiliateCommissionWithRelations[];
	referredUsers?: User[];
	transactions?: TransactionPremiumClass[];
};
