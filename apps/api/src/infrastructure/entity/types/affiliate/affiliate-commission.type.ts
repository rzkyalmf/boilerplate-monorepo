import type { AffiliateCommission } from "../../../../../generated/prisma/client.js";

// Type Affiliate Commission
export type CreateAffiliateCommission = Pick<
	AffiliateCommission,
	"amount" | "affiliateCodeId" | "transactionId"
>;
export type UpdateAffiliateCommission = Partial<AffiliateCommission>;

// Type untuk relasi dengan AffiliateCode dan Transaction
export type AffiliateCommissionWithRelations = AffiliateCommission & {
	affiliateCode?: {
		id: string;
		code: string;
		userId: string;
		user?: {
			id: string;
			name: string;
			email: string;
		};
	};
	transaction?: {
		id: string;
		amount: number;
		userId: string;
		user?: {
			id: string;
			name: string;
			email: string;
		};
		batchPremiumClass?: {
			id: string;
			premiumClass?: {
				id: string;
				title: string;
			};
		};
	};
};
