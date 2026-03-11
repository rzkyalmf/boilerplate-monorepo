import type {
	InstallmentPayment,
	PointTransaction,
	TransactionPremiumClass,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateInstallmentPayment,
	CreatePointTransaction,
	CreateTransactionPremiumClass,
	TransactionPremiumClassFilters,
	TransactionPremiumClassWithRelations,
	UpdateInstallmentPayment,
	UpdatePointTransaction,
	UpdateTransactionPremiumClass,
} from "../../types/transaction/transaction.type.js";

// Interface Transaction
export interface ITransactionPremiumClass {
	getAll: (
		filters: TransactionPremiumClassFilters,
	) => Promise<TransactionPremiumClassWithRelations[]>;
	getAllByPremiumClassId: (
		premiumClassId: string,
	) => Promise<TransactionPremiumClassWithRelations[]>;
	getAllByUserAndPremiumClassId: (
		userId: string,
		premiumClassId: string,
	) => Promise<TransactionPremiumClassWithRelations[]>;
	getOne: (idOrMayarTransactionId: string) => Promise<TransactionPremiumClass>;
	getOneWithRelations: (
		id: string,
	) => Promise<TransactionPremiumClassWithRelations>;
	create: (
		data: CreateTransactionPremiumClass,
	) => Promise<TransactionPremiumClass>;
	update: (
		id: string,
		data: UpdateTransactionPremiumClass,
	) => Promise<TransactionPremiumClass>;
	delete: (id: string) => Promise<void>;
}

export interface IInstallmentPayment {
	getOne: (idOrMayarTransactionId: string) => Promise<InstallmentPayment>;
	create: (data: CreateInstallmentPayment) => Promise<InstallmentPayment>;
	findByMayarTransactionId: (
		mayarTransactionId: string,
	) => Promise<InstallmentPayment>;
	update: (
		id: string,
		data: UpdateInstallmentPayment,
	) => Promise<InstallmentPayment>;
}

export interface IPointTransaction {
	create: (data: CreatePointTransaction) => Promise<PointTransaction>;
	update: (
		id: string,
		data: UpdatePointTransaction,
	) => Promise<PointTransaction>;
	getAllByUserId: (userId: string) => Promise<PointTransaction[]>;
	// Tambahkan method untuk mencari berdasarkan Mayar Transaction ID
	findByMayarTransactionId: (
		mayarTransactionId: string,
	) => Promise<PointTransaction>;
	// Ambil semua transaksi poin berdasarkan kode Free Mizaj
	getAllByCode: (code: string) => Promise<PointTransaction[]>;
}
