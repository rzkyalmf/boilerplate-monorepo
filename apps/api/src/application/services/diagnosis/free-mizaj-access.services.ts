import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	InsufficientBalanceError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IFreeMizajAccess } from "../../../infrastructure/entity/interfaces/diagnosis/free-mizaj-access.interface.js";
import type { IPointTransaction } from "../../../infrastructure/entity/interfaces/transaction/transaction.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import { generateRandomAlphaNumeric } from "../../helpers/crypto/crypto.helpers.js";
import type { IJWT } from "../../security/jwt/interfaces/jwt.interface.js";

@injectable()
export class FreeMizajAccessServices {
	constructor(
		@inject(TYPES.freeMizajAccessRepo)
		private freeMizajAccessRepo: IFreeMizajAccess,
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.pointTransactionRepo)
		private pointTransactionRepo: IPointTransaction,
		@inject(TYPES.jwt) private jwt: IJWT,
	) {}

	async verifyCode(code: string) {
		try {
			const record = await this.freeMizajAccessRepo.getByCode(code);

			if (!record) {
				throw new NotFoundError("Kode tidak ditemukan");
			}

			if (record.points <= 0 && record.isActive === false) {
				throw new InsufficientBalanceError(
					"Kode sudah tidak aktif atau kode point telah habis",
				);
			}

			const token = await this.jwt.signDiagnosis({
				code,
			});

			return token;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}

			throw error;
		}
	}

	async verifyAccessToken(token: string) {
		try {
			const payload = await this.jwt.verifyDiagnosis(token);
			const code = await this.freeMizajAccessRepo.getByCode(payload.code);

			if (!code) {
				throw new NotFoundError("Kode tidak ditemukan");
			}

			return code;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}

			throw error;
		}
	}

	// Buat kode/token Free Mizaj baru dan potong poin user sesuai nilai kode
	async createCode(userId: string, points: number) {
		// Validasi input
		if (!userId) throw new ValidationError("User tidak valid");
		if (!points || points <= 9)
			throw new ValidationError("Jumlah poin untuk kode harus lebih dari 9");

		// Cek saldo user
		const user = await this.userRepo.getOne(userId);
		if (user.points < points) {
			throw new InsufficientBalanceError(
				`Saldo poin tidak mencukupi. Dibutuhkan ${points} poin, saldo Anda ${user.points} poin`,
			);
		}

		// Generate kode otomatis 6 karakter alfanumerik (A-Z, 0-9)
		let generated = "";
		for (let i = 0; i < 10; i++) {
			const candidate = generateRandomAlphaNumeric(6);
			const exist = await this.freeMizajAccessRepo.getByCode(candidate);
			if (!exist) {
				generated = candidate;
				break;
			}
		}
		if (!generated) {
			throw new DBError("Gagal membuat kode unik, coba lagi");
		}
		const code = generated;

		// Catat transaksi pemakaian poin dan kurangi saldo user
		await this.pointTransactionRepo.create({
			userId,
			type: "USE",
			amount: points,
			code: code,
			note: `Membuat Free Mizaj Token ${code}`,
			paymentLink: null,
			mayarTransactionId: null,
			paymentStatus: "PAID",
		});
		await this.userRepo.update(userId, { points: user.points - points });

		// Buat record code
		const record = await this.freeMizajAccessRepo.create({
			code,
			userId,
			points,
			isActive: true,
		});

		return record;
	}

	async getCodesByUser(userId: string, page = 1, limit = 10) {
		if (!userId) throw new ValidationError("User tidak valid");
		return await this.freeMizajAccessRepo.getAllByUserId(userId, page, limit);
	}

	async toggleCodeActive(userId: string, code: string) {
		if (!userId) throw new ValidationError("User tidak valid");
		if (!code || code.trim().length === 0)
			throw new ValidationError("Kode tidak valid");

		try {
			const record = await this.freeMizajAccessRepo.getByCode(code);
			if (!record || record.userId !== userId) {
				throw new NotFoundError("Kode tidak ditemukan");
			}
			const targetActive = !record.isActive;
			// Tidak boleh mengaktifkan jika poin 0
			if (targetActive && record.points === 0) {
				throw new ValidationError("Kode tidak bisa diaktifkan karena poin 0");
			}
			const updated = await this.freeMizajAccessRepo.updateActiveByCode(
				code,
				targetActive,
			);
			return updated;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
