import type { TransactionPremiumClass } from "../../../../generated/prisma/client.js";

type User = { name: string } | null;

interface PremiumClassAccess {
	id: string;
	userId: string;
	onBanned: boolean;
}

interface PremiumClassInfo {
	title: string;
	level: string | null;
}

interface BatchInfo {
	batchName: string;
}

export class TransactionDTO {
	private trx: TransactionPremiumClass & {
		user?: User;
		batchPremiumClass?: {
			premiumClassAccess: PremiumClassAccess[];
			premiumClass: PremiumClassInfo;
			batch: BatchInfo;
		};
	};

	constructor(trx: TransactionDTO["trx"]) {
		this.trx = trx;
	}

	private getAccess() {
		return this.trx.batchPremiumClass?.premiumClassAccess.find(
			(acc) => acc.userId === this.trx.userId,
		);
	}

	forAdmin() {
		const access = this.getAccess();

		return {
			id: this.trx.id,
			name: this.trx.user?.name ?? null,
			paymentPlan: this.trx.paymentPlan,
			amount: this.trx.amount,
			isFullyPaid: this.trx.isFullyPaid,
			installmentPerMonth: this.trx.installmentPerMonth,
			installmentMonths: this.trx.installmentMonths,
			installmentPaidCount: this.trx.installmentPaidCount,
			installmentDueDate: this.trx.installmentDueDate ?? null,

			batchPremiumClassId: this.trx.batchPremiumClassId,
			batchName: this.trx.batchPremiumClass?.batch?.batchName ?? null,
			premiumClassAccessId: access?.id ?? null,
			onBanned: access?.onBanned ?? false,
		};
	}

	forDetail() {
		const access = this.getAccess();
		const batchPremium = this.trx.batchPremiumClass;

		return {
			id: this.trx.id,
			title: batchPremium?.premiumClass?.title ?? "-",
			level: batchPremium?.premiumClass?.level ?? "-",
			batchName: batchPremium?.batch?.batchName ?? "-",
			onBanned: access?.onBanned ?? false,
			amount: this.trx.amount,

			paymentPlan: this.trx.paymentPlan,
			isFullyPaid: this.trx.isFullyPaid,
			installmentPerMonth: this.trx.installmentPerMonth,
			installmentMonths: this.trx.installmentMonths,
			installmentPaidCount: this.trx.installmentPaidCount,
			installmentDueDate: this.trx.installmentDueDate ?? null,
		};
	}
}
