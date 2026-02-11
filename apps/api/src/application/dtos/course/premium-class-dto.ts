import {
	type Batch,
	type BatchPremiumClass,
	type PremiumClass,
	TypeClass,
} from "../../../../generated/prisma/client.js";

type BatchPremiumClassWithBatch = BatchPremiumClass & {
	batch?: Batch;
};

export class PremiumClassDTO {
	private premiumClass: PremiumClass & {
		batchPremiumClass?: BatchPremiumClassWithBatch[];
	};

	constructor(premiumClass: PremiumClassDTO["premiumClass"]) {
		this.premiumClass = premiumClass;
	}

	forDetail() {
		const totalBatch = this.premiumClass.batchPremiumClass?.length ?? 0;
		const typeClass =
			this.premiumClass.type === TypeClass.INTENSIF
				? "Intensif"
				: this.premiumClass.type === TypeClass.PRAKTIKUM
					? "Praktikum"
					: "Tambahan";

		return {
			id: this.premiumClass.id,
			title: this.premiumClass.title,
			level: this.premiumClass.level,
			typeClass: typeClass,
			price: this.premiumClass.price,
			isInstallmentAvailable: this.premiumClass.isInstallmentAvailable,
			installmentPerMonth: this.premiumClass.installmentPerMonth,
			installmentMonths: this.premiumClass.installmentMonths,
			installmentTotal: this.premiumClass.installmentTotal,
			totalBatch,
		};
	}

	forGetOne() {
		const typeClass =
			this.premiumClass.type === TypeClass.INTENSIF
				? "Intensif"
				: this.premiumClass.type === TypeClass.PRAKTIKUM
					? "Praktikum"
					: "Tambahan";

		return {
			id: this.premiumClass.id,
			title: this.premiumClass.title,
			typeClass: typeClass,
			level: this.premiumClass.level,
		};
	}

	forActiveBatch() {
		const activeBatch = this.premiumClass.batchPremiumClass?.find(
			(bp) => bp.isActive,
		);

		return {
			id: this.premiumClass.id,
			title: this.premiumClass.title,
			level: this.premiumClass.level,
			price: this.premiumClass.price,
			isInstallmentAvailable: this.premiumClass.isInstallmentAvailable,
			installmentPerMonth: this.premiumClass.installmentPerMonth,
			installmentMonths: this.premiumClass.installmentMonths,
			activeBatch: activeBatch?.batch
				? {
						batchPremiumClassId: activeBatch.id,
						batchId: activeBatch.batchId,
						batchName: activeBatch.batch.batchName,
						date: activeBatch.batch.date,
					}
				: null,
		};
	}
}
