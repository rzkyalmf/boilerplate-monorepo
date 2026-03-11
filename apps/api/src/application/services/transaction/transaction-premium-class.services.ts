import { inject, injectable } from "inversify";
import "reflect-metadata";
import {
	AutorizationError,
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IAffiliateCode } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-code.interface.js";
import type { IAffiliateCommission } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-commission.interface.js";
import type { IBatchPremiumClass } from "../../../infrastructure/entity/interfaces/course/batch.interface.js";
import type { IPremiumClassAccess } from "../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type { ITransactionPremiumClass } from "../../../infrastructure/entity/interfaces/transaction/transaction.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type {
	CreateTransactionPremiumClass,
	TransactionPremiumClassFilters,
} from "../../../infrastructure/entity/types/transaction/transaction.type.js";
import { TransactionDTO } from "../../dtos/transaction/transaction-dto.js";

@injectable()
export class TransactionPremiumClassServices {
	constructor(
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.premiumClassAccessRepo)
		private premiumClassAccessRepo: IPremiumClassAccess,
		@inject(TYPES.batchPremiumClassRepo)
		private batchPremiumClassRepo: IBatchPremiumClass,
		@inject(TYPES.transactionPremiumClassRepo)
		private transactionPremiumClassRepo: ITransactionPremiumClass,
		@inject(TYPES.affiliateCommissionRepo)
		private affiliateCommissionRepo: IAffiliateCommission,
		@inject(TYPES.affiliateCodeRepo) private affiliateCodeRepo: IAffiliateCode,
	) {}

	async getAll(filters: TransactionPremiumClassFilters) {
		try {
			const { batchPremiumClassId } = filters;

			const trx = await this.transactionPremiumClassRepo.getAll(filters);

			return trx.map((t) =>
				batchPremiumClassId
					? new TransactionDTO(t).forAdmin()
					: new TransactionDTO(t).forDetail(),
			);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllBannedByPremiumClassId(premiumClassId: string) {
		try {
			const trx =
				await this.transactionPremiumClassRepo.getAllByPremiumClassId(
					premiumClassId,
				);
			const mapped = trx.map((t) => new TransactionDTO(t).forAdmin());
			return mapped.filter((m) => m.onBanned === true);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getByEmailAndPremiumClassId(email: string, premiumClassId: string) {
		try {
			const user = await this.userRepo.getOne(email.toLowerCase());

			if (!user) {
				throw new NotFoundError("User not found");
			}

			const transactions =
				await this.transactionPremiumClassRepo.getAllByUserAndPremiumClassId(
					user.id,
					premiumClassId,
				);

			if (!transactions || transactions.length === 0) {
				throw new NotFoundError("Transaction not found");
			}

			return transactions.map((trx) => new TransactionDTO(trx).forAdmin());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.transactionPremiumClassRepo.getOne(id);
			return data;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async adminUpdateBatch(
		transactionId: string,
		targetBatchPremiumClassId: string,
	) {
		try {
			const currentTransaction =
				await this.transactionPremiumClassRepo.getOneWithRelations(
					transactionId,
				);
			const currentBatch = currentTransaction.batchPremiumClass;
			const targetBatch = await this.batchPremiumClassRepo.getOne(
				targetBatchPremiumClassId,
			);

			if (!currentBatch) {
				throw new NotFoundError("Batch Premium Class not found");
			}

			if (!targetBatch) {
				throw new NotFoundError("Target batch not found");
			}

			if (currentBatch.premiumClassId !== targetBatch.premiumClassId) {
				throw new ValidationError("Batch target tidak sesuai dengan kelas");
			}

			const existingAccess =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					currentTransaction.userId,
					targetBatchPremiumClassId,
				);

			if (existingAccess) {
				throw new AutorizationError("User already has access to target batch");
			}

			const currentAccess =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					currentTransaction.userId,
					currentTransaction.batchPremiumClassId,
				);

			if (!currentAccess) {
				throw new NotFoundError("Premium class access not found");
			}

			await this.premiumClassAccessRepo.update(currentAccess.id, {
				batchPremiumClassId: targetBatchPremiumClassId,
			});

			const updated = await this.transactionPremiumClassRepo.update(
				transactionId,
				{
					batchPremiumClassId: targetBatchPremiumClassId,
				},
			);

			return updated;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(data: CreateTransactionPremiumClass) {
		try {
			const getBatchClass = await this.batchPremiumClassRepo.getOne(
				data.batchPremiumClassId,
			);

			if (!getBatchClass) {
				throw new NotFoundError("Batch Premium Class not found");
			}

			if (
				data.paymentPlan === "INSTALLMENT" &&
				!getBatchClass.premiumClass.isInstallmentAvailable
			) {
				throw new ValidationError("Kelas ini tidak tersedia untuk cicilan.");
			}

			const getUser = await this.userRepo.getOne(data.userId);

			if (!getUser) {
				throw new NotFoundError("User not found");
			}

			const checkUserPremiumClass =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					data.userId,
					data.batchPremiumClassId,
				);

			if (checkUserPremiumClass) {
				throw new AutorizationError(
					"User already has access to this premium class",
				);
			}

			// hit API dari payment Gateway.
			const res = await fetch("https://api.mayar.id/hl/v1/payment/create", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${process.env.MAYAR_API_KEY}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					name: getUser.name,
					email: getUser.email,
					amount: Number(data.amount),
					description: `Pembayaran untuk ${getBatchClass.premiumClass.title}`,
					mobile: "000000000000",
				}),
			});

			// receive response
			const getDataRes = (await res.json()) as {
				messages: string;
				data: { link: string; id: string };
			};

			if (getDataRes.messages !== "success") {
				throw new ValidationError("Failed to create transaction");
			}

			const isInstallment = data.paymentPlan === "INSTALLMENT";
			const dueDate = new Date();
			dueDate.setDate(dueDate.getDate() + 30); // +30 hari

			const createTransaction = await this.transactionPremiumClassRepo.create({
				amount: isInstallment
					? data.amount * (data.installmentMonths ?? 1)
					: data.amount,
				userId: getUser.id,
				paymentLink: getDataRes.data.link,
				mayarTransactionId: getDataRes.data.id,
				batchPremiumClassId: getBatchClass.id,
				paymentPlan: data.paymentPlan,
				installmentPerMonth: isInstallment ? data.amount : undefined,
				installmentMonths: isInstallment ? data.installmentMonths : undefined,
				installmentPaidCount: isInstallment ? 1 : undefined,
				installmentDueDate: isInstallment ? dueDate : undefined,
				isFullyPaid: data.paymentPlan === "FULL",
				referredByAffiliateId: getUser.referredByAffiliateId ?? undefined,
			});

			return createTransaction;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async confirmPayment(id: string, paymentPlan: string, onBanned?: boolean) {
		try {
			// Tandai transaksi sebagai dibayar
			const isFullPayment = paymentPlan === "FULL";

			const updatedData = await this.transactionPremiumClassRepo.update(id, {
				paymentStatus: "PAID",
				isFullyPaid: isFullPayment ? true : undefined,
			});

			await this.premiumClassAccessRepo.create({
				userId: updatedData.userId,
				batchPremiumClassId: updatedData.batchPremiumClassId,
				onBanned: onBanned ?? false,
			});

			const getUser = await this.userRepo.getOne(updatedData.userId);

			if (getUser.role !== "ADMIN" && getUser.role !== "STUDENT") {
				await this.userRepo.update(updatedData.userId, {
					role: "STUDENT",
				});
			}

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
							(updatedData.amount * affiliateCode.commissionValue) / 100,
						);
					} else if (affiliateCode.commissionType === "FIXED") {
						commissionAmount = affiliateCode.commissionValue;
					}

					// Buat affiliate commission
					await this.affiliateCommissionRepo.create({
						amount: commissionAmount,
						affiliateCodeId: affiliateCode.id,
						transactionId: updatedData.id,
					});

					// Increment total conversions untuk affiliate code
					await this.affiliateCodeRepo.incrementConversions(affiliateCode.id);
				}
			}

			return updatedData;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	// Admin-only: buat transaksi berdasarkan email dan batch, lalu konfirmasi pembayaran
	async adminCreateByEmail(
		email: string,
		batchPremiumClassId: string,
		paymentPlan: "FULL" | "INSTALLMENT",
		installmentMonths?: number,
	) {
		try {
			// Cari user berdasarkan email
			const user = await this.userRepo.getOne(email);

			// Validasi batch premium class
			const batchClass =
				await this.batchPremiumClassRepo.getOne(batchPremiumClassId);

			if (
				paymentPlan === "INSTALLMENT" &&
				!batchClass.premiumClass.isInstallmentAvailable
			) {
				throw new ValidationError("Kelas ini tidak tersedia untuk cicilan.");
			}

			// Cek akses yang sudah ada agar tidak duplikat
			const existingAccess =
				await this.premiumClassAccessRepo.findByUserIdAndBatchPremiumClassId(
					user.id,
					batchPremiumClassId,
				);

			if (existingAccess) {
				throw new AutorizationError(
					"User already has access to this premium class",
				);
			}

			const isInstallment = paymentPlan === "INSTALLMENT";
			const months =
				installmentMonths ?? batchClass.premiumClass.installmentMonths ?? 1;
			const monthlyAmount =
				batchClass.premiumClass.installmentPerMonth ??
				batchClass.premiumClass.price;
			const totalAmount = isInstallment
				? monthlyAmount * months
				: batchClass.premiumClass.price;
			const dueDate = new Date();
			dueDate.setDate(dueDate.getDate() + 30);

			const manualTransaction = await this.transactionPremiumClassRepo.create({
				amount: totalAmount,
				userId: user.id,
				paymentPlan,
				batchPremiumClassId: batchClass.id,
				paymentLink: "MANUAL",
				mayarTransactionId: `MANUAL-${crypto.randomUUID()}`,
				isFullyPaid: paymentPlan === "FULL",
				installmentPerMonth: isInstallment ? monthlyAmount : undefined,
				installmentMonths: isInstallment ? months : undefined,
				installmentPaidCount: isInstallment ? 1 : undefined,
				installmentDueDate: isInstallment ? dueDate : undefined,
			});

			const confirmed = await this.confirmPayment(
				manualTransaction.id,
				paymentPlan,
				true,
			);

			return new TransactionDTO(confirmed).forDetail();
		} catch (error) {
			if (
				error instanceof NotFoundError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
