import type { BatchPremiumClass } from "../../../../generated/prisma/client.js";

export class BatchPremiumClassDTO {
	private batchPremiumClass: BatchPremiumClass & {
		batch?: {
			id: string;
			batchName: string;
			date: string;
		};
		transactionPremiumClass?: {
			id: string;
			paymentStatus: string;
		}[];
	};

	constructor(batchPremiumClass: BatchPremiumClassDTO["batchPremiumClass"]) {
		this.batchPremiumClass = batchPremiumClass;
	}

	forDetail() {
		const totalTransactions =
			this.batchPremiumClass.transactionPremiumClass?.length || 0;

		const totalPaidTransactions =
			this.batchPremiumClass.transactionPremiumClass?.filter(
				(t) => t.paymentStatus !== "UNPAID",
			).length || 0;

		return {
			batchPremiumClassId: this.batchPremiumClass.id,
			batchId: this.batchPremiumClass.batch?.id,
			premiumClassId: this.batchPremiumClass.premiumClassId,
			batchName: this.batchPremiumClass.batch?.batchName,
			batchActive: this.batchPremiumClass.isActive,
			date: this.batchPremiumClass.batch?.date,
			totalPaidTransactions,
			totalTransactions,
		};
	}
}
