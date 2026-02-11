import * as crypto from "node:crypto";
import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IAffiliateCode } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-code.interface.js";
import type { IAffiliateCommission } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-commission.interface.js";
import type { IPremiumClassAccess } from "../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type {
	IInstallmentPayment,
	ITransactionPremiumClass,
} from "../../../infrastructure/entity/interfaces/transaction/transaction.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type { CreateInstallmentPayment } from "../../../infrastructure/entity/types/transaction/transaction.type.js";
import "reflect-metadata";

@injectable()
export class InstallmentPaymentServices {
	constructor(
		@inject(TYPES.installmentPaymentRepo)
		private installmentPaymentRepo: IInstallmentPayment,

		@inject(TYPES.transactionPremiumClassRepo)
		private transactionPremiumClassRepo: ITransactionPremiumClass,

		@inject(TYPES.userRepo) private userRepo: IUser,

		@inject(TYPES.premiumClassAccessRepo)
		private premiumClassAccessRepo: IPremiumClassAccess,

		@inject(TYPES.affiliateCommissionRepo)
		private affiliateCommissionRepo: IAffiliateCommission,

		@inject(TYPES.affiliateCodeRepo) private affiliateCodeRepo: IAffiliateCode,
	) {}

	async getOne(id: string) {
		try {
			const data = await this.installmentPaymentRepo.getOne(id);
			return data;
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async create(data: CreateInstallmentPayment) {
		try {
			const trx = await this.transactionPremiumClassRepo.getOne(
				data.transactionPremiumClassId,
			);

			if (!trx) throw new NotFoundError("Transaksi tidak ditemukan");

			if (trx.paymentPlan !== "INSTALLMENT")
				throw new ValidationError("Transaksi ini bukan cicilan");

			if (trx.isFullyPaid) throw new ValidationError("Cicilan sudah lunas.");

			const expectedAmount = trx.installmentPerMonth ?? 0;
			if (data.amount !== expectedAmount) {
				throw new ValidationError(`Jumlah cicilan harus ${expectedAmount}`);
			}

			const getUser = await this.userRepo.getOne(trx.userId);

			if (!getUser) throw new NotFoundError("User tidak ditemukan");

			const nextInstallmentNumber = (trx.installmentPaidCount ?? 0) + 1;

			// Call Mayar API
			const res = await fetch("https://api.mayar.id/hl/v1/payment/create", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${process.env.MAYAR_API_KEY}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					name: getUser.name,
					email: getUser.email,
					amount: data.amount,
					description: `Cicilan ke ${nextInstallmentNumber}`,
					mobile: "000000000000",
				}),
			});

			const getDataRes = (await res.json()) as {
				messages: string;
				data: { link: string; id: string };
			};

			if (getDataRes.messages !== "success") {
				throw new ValidationError("Gagal membuat payment link dari Mayar");
			}

			// Save to DB
			const created = await this.installmentPaymentRepo.create({
				transactionPremiumClassId: data.transactionPremiumClassId,
				amount: data.amount,
				paymentLink: getDataRes.data.link,
				mayarTransactionId: getDataRes.data.id,
			});

			return created;
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}

	async confirmInstallmentPayment(mayarTransactionId: string) {
		try {
			// 1. Cari installment payment berdasarkan transactionId (Mayar)
			const installment =
				await this.installmentPaymentRepo.findByMayarTransactionId(
					mayarTransactionId,
				);

			if (!installment) {
				throw new NotFoundError("Installment payment tidak ditemukan");
			}

			// 2. Tandai cicilan sebagai PAID
			await this.installmentPaymentRepo.update(installment.id, {
				paymentStatus: "PAID",
			});

			// 3. Tambah count installment di transaction utama
			const trx = await this.transactionPremiumClassRepo.getOne(
				installment.transactionPremiumClassId,
			);

			const updatedPaidCount = (trx.installmentPaidCount ?? 0) + 1;
			const isFullyPaid = updatedPaidCount >= (trx.installmentMonths ?? 1);

			const currentDueDate = trx.installmentDueDate ?? new Date();
			const nextDueDate = new Date(currentDueDate);
			nextDueDate.setDate(nextDueDate.getDate() + 30);

			await this.transactionPremiumClassRepo.update(trx.id, {
				installmentPaidCount: updatedPaidCount,
				isFullyPaid: isFullyPaid,
				installmentDueDate: isFullyPaid ? null : nextDueDate,
			});

			const checkUserPremiumClass =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					trx.userId,
					trx.batchPremiumClassId,
				);

			if (checkUserPremiumClass.onBanned === true) {
				await this.premiumClassAccessRepo.update(checkUserPremiumClass.id, {
					onBanned: false,
				});
			}

			const getUser = await this.userRepo.getOne(trx.userId);

			// Buat affiliate commission jika user direferensikan oleh affiliate
			if (getUser.referredByAffiliateId) {
				const affiliateCode = await this.affiliateCodeRepo.getByUserId(
					getUser.referredByAffiliateId,
				);

				if (affiliateCode?.isActive) {
					// Hitung komisi berdasarkan tipe komisi
					let commissionAmount = 0;

					if (affiliateCode.commissionType === "PERCENTAGE") {
						commissionAmount = Math.floor(
							(installment.amount * affiliateCode.commissionInstallmentValue) /
								100,
						);
					} else if (affiliateCode.commissionType === "FIXED") {
						commissionAmount = affiliateCode.commissionInstallmentValue;
					}

					// Buat affiliate commission
					await this.affiliateCommissionRepo.create({
						amount: commissionAmount,
						affiliateCodeId: affiliateCode.id,
						transactionId: installment.id,
					});

					// Increment total conversions untuk affiliate code
					await this.affiliateCodeRepo.incrementConversions(affiliateCode.id);
				}
			}

			return { status: "success", isFullyPaid: isFullyPaid };
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async createManualInstallmentPaymentAndConfirm(
		transactionPremiumClassId: string,
	) {
		try {
			const trx = await this.transactionPremiumClassRepo.getOne(
				transactionPremiumClassId,
			);

			if (trx.paymentPlan !== "INSTALLMENT")
				throw new ValidationError("Transaksi ini bukan cicilan");

			if (trx.isFullyPaid) throw new ValidationError("Cicilan sudah lunas.");

			const amount = trx.installmentPerMonth ?? 0;
			const manualId = `MANUAL-${crypto.randomUUID()}`;

			const created = await this.installmentPaymentRepo.create({
				transactionPremiumClassId,
				amount,
				paymentLink: "MANUAL",
				mayarTransactionId: manualId,
			});

			await this.confirmInstallmentPayment(manualId);

			const updatedTrx = await this.transactionPremiumClassRepo.getOne(trx.id);

			return {
				installmentPaymentId: created.id,
				transactionPremiumClassId: updatedTrx.id,
				installmentPaidCount: updatedTrx.installmentPaidCount ?? 0,
				isFullyPaid: updatedTrx.isFullyPaid ?? false,
				installmentDueDate: updatedTrx.installmentDueDate ?? null,
			};
		} catch (error) {
			if (error instanceof DBError) throw error;
			throw error;
		}
	}
}
