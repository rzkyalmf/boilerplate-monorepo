import "reflect-metadata";

import { inject, injectable } from "inversify";
import type { PaymentStatus } from "../../../../generated/prisma/client.js";
import {
	DBError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IPointTransaction } from "../../../infrastructure/entity/interfaces/transaction/transaction.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type { CreatePointTransaction } from "../../../infrastructure/entity/types/transaction/transaction.type.js";
import { toPointTransactionDTO } from "../../dtos/transaction/point-transaction.dto.js";

@injectable()
export class PointTransactionServices {
	constructor(
		@inject(TYPES.pointTransactionRepo)
		private pointTransactionRepo: IPointTransaction,
		@inject(TYPES.userRepo) private userRepo: IUser,
	) {}

	async create(data: CreatePointTransaction) {
		const {
			userId,
			amount,
			type,
			note,
			paymentLink,
			mayarTransactionId,
			paymentStatus,
			code,
		} = data;

		// Validasi amount
		if (amount <= 0) {
			throw new DBError("Amount must be greater than 0");
		}

		// Flow top-up berbayar: jika ada mayarTransactionId/paymentLink, jangan update poin dulu
		if (type === "ADD" && (paymentLink || mayarTransactionId)) {
			const status: PaymentStatus = paymentStatus ?? "UNPAID";
			const trx = await this.pointTransactionRepo.create({
				userId,
				amount,
				type,
				note,
				paymentLink,
				mayarTransactionId,
				paymentStatus: status,
				code: code ?? null,
			});
			return trx;
		}

		// Ambil user untuk cek saldo
		const user = await this.userRepo.getOne(userId);

		if (type === "USE" && user.points < amount) {
			throw new DBError("Insufficient points");
		}

		// Buat record point transaction (ledger internal)
		const trx = await this.pointTransactionRepo.create({
			userId,
			amount,
			type,
			note,
			paymentLink: paymentLink ?? null,
			mayarTransactionId: mayarTransactionId ?? null,
			paymentStatus: "PAID",
			code: code ?? null,
		});

		// Update saldo user
		const newPoints =
			type === "ADD" ? user.points + amount : user.points - amount;
		await this.userRepo.update(userId, { points: newPoints });

		return trx;
	}

	async getAllByUserId(userId: string) {
		const transactions = await this.pointTransactionRepo.getAllByUserId(userId);
		const paidTransactions = transactions.filter(
			(t) => t.paymentStatus === "PAID",
		);
		return paidTransactions.map(toPointTransactionDTO);
	}

	async getAllByCode(code: string) {
		const transactions = await this.pointTransactionRepo.getAllByCode(code);
		// hanya tampilkan transaksi yang sudah PAID dan tipe USE (pemakaian)
		const filtered = transactions.filter(
			(t) => t.paymentStatus === "PAID" && t.type === "USE",
		);
		return filtered.map(toPointTransactionDTO);
	}

	// Grant point untuk user yang sudah menjadi mentor (ADMIN only)
	async sendPointsToMentor(email: string, amountPoints: number) {
		if (!amountPoints || amountPoints <= 0)
			throw new ValidationError("Jumlah poin harus lebih dari 0");

		const user = await this.userRepo.checkEmailExists(email);

		if (!user) {
			throw new ValidationError("User tidak ditemukan");
		}

		// Pastikan user sudah menjadi konsultan/mentor
		// if (user.roleDiagnosis !== "KONSULTAN") {
		//   throw new ValidationError(
		//     "User belum menjadi mentor/konsultan, tidak bisa diberikan poin"
		//   );
		// }

		const trx = await this.create({
			userId: user.id,
			type: "ADD",
			amount: amountPoints,
			note: "Grant points for mentor by ADMIN",
			paymentLink: null,
			mayarTransactionId: null,
			paymentStatus: "PAID",
			code: null,
		});

		return toPointTransactionDTO(trx);
	}

	// Buat top-up berbayar: generate payment link Mayar, simpan UNPAID tanpa update poin
	async createTopUp(
		userId: string,
		payload: { amountPoints: number; note?: string | null },
	) {
		const { amountPoints, note } = payload;

		if (amountPoints <= 0) {
			throw new ValidationError("Jumlah poin harus lebih dari 0");
		}

		const unitPrice = Number(process.env.POINT_UNIT_PRICE);
		if (!unitPrice || Number.isNaN(unitPrice) || unitPrice <= 0) {
			throw new ValidationError(
				"POINT_UNIT_PRICE belum diset atau tidak valid",
			);
		}

		const user = await this.userRepo.getOne(userId);

		const totalAmountRupiah = amountPoints * unitPrice;

		// Panggil Mayar API mengikuti pola yang ada
		const res = await fetch("https://api.mayar.id/hl/v1/payment/create", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${process.env.MAYAR_API_KEY}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				name: user.name,
				email: user.email,
				amount: totalAmountRupiah,
				description: "Point Top-up",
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

		// Simpan transaksi UNPAID, tanpa update poin
		const trx = await this.create({
			userId,
			type: "ADD",
			amount: amountPoints,
			note: note ?? null,
			paymentLink: getDataRes.data.link,
			mayarTransactionId: getDataRes.data.id,
			paymentStatus: "UNPAID",
			code: null,
		});

		return trx;
	}

	// Konfirmasi top-up berbayar: ubah status menjadi PAID lalu tambah poin
	async confirmTopUp(mayarTransactionId: string) {
		// 1. Cari transaksi berdasarkan mayarTransactionId
		const trx =
			await this.pointTransactionRepo.findByMayarTransactionId(
				mayarTransactionId,
			);

		// 2. Update status menjadi PAID
		await this.pointTransactionRepo.update(trx.id, { paymentStatus: "PAID" });

		// 3. Tambah poin ke user
		const user = await this.userRepo.getOne(trx.userId);
		const newPoints = user.points + trx.amount;
		await this.userRepo.update(trx.userId, { points: newPoints });

		return { status: "success" };
	}
}
