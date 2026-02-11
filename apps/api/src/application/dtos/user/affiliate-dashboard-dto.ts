import type {
	AffiliateCode,
	AffiliateCommission,
	AffiliateCommissionStatus,
	TransactionPremiumClass,
	User,
} from "../../../../generated/prisma/client.js";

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

type AffiliateCodeWithRelations = AffiliateCode & {
	commissions?: AffiliateCommissionWithRelations[];
	referredUsers?: User[];
	transactions?: TransactionPremiumClass[];
};

interface CommissionDetail {
	id: string;
	name: string;
	commission: number;
	status: AffiliateCommissionStatus;
	createdAt: Date;
	paidAt: Date | null;
}

export class AffiliateDashboardDTO {
	private affiliateCode: AffiliateCodeWithRelations;

	constructor(affiliateCode: AffiliateCodeWithRelations) {
		this.affiliateCode = affiliateCode;
	}

	forDashboard() {
		const totalCommissions = this.affiliateCode.commissions?.length || 0;
		const totalEarnings = this.affiliateCode.totalEarnings || 0;
		const totalReferrals = this.affiliateCode.referredUsers?.length || 0;
		const totalClicks = this.affiliateCode.totalClicks || 0;
		const totalConversions = this.affiliateCode.totalConversions || 0;

		// Hitung pending commissions
		const pendingCommissions =
			this.affiliateCode.commissions?.filter(
				(commission) => commission.status === "PENDING",
			).length || 0;

		// Hitung paid commissions
		const paidCommissions =
			this.affiliateCode.commissions?.filter(
				(commission) => commission.status === "PAID",
			).length || 0;

		// Hitung total pending earnings
		const pendingEarnings =
			this.affiliateCode.commissions
				?.filter((commission) => commission.status === "PENDING")
				.reduce((total, commission) => total + commission.amount, 0) || 0;

		// Hitung conversion rate
		const conversionRate =
			totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

		// Buat list komisi untuk table
		const commissionList: CommissionDetail[] =
			this.affiliateCode.commissions?.map((commission) => ({
				id: commission.id,
				name: commission.transaction.user.name,
				commission: commission.amount,
				status: commission.status,
				createdAt: commission.createdAt,
				paidAt: commission.paidAt || null,
			})) || [];

		return {
			affiliateCode: this.affiliateCode.code,
			isActive: this.affiliateCode.isActive,
			commissionType: this.affiliateCode.commissionType,
			commissionValue: this.affiliateCode.commissionValue,
			commissionInstallmentValue: this.affiliateCode.commissionInstallmentValue,
			statistics: {
				totalClicks,
				totalConversions,
				totalReferrals,
				totalEarnings,
				pendingEarnings,
				conversionRate: Math.round(conversionRate * 100) / 100, // Round to 2 decimal places
			},
			commissions: {
				total: totalCommissions,
				pending: pendingCommissions,
				paid: paidCommissions,
				list: commissionList,
			},
			createdAt: this.affiliateCode.createdAt,
		};
	}

	static forUserDashboard(affiliateCode: AffiliateCodeWithRelations) {
		return new AffiliateDashboardDTO(affiliateCode).forDashboard();
	}
}
