import "reflect-metadata";

import * as crypto from "node:crypto";
import { inject, injectable } from "inversify";
import {
	DBError,
	InsufficientBalanceError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IDiagnosisForm } from "../../../infrastructure/entity/interfaces/diagnosis/diagnosis-form.interface.js";
import type { IFreeMizajAccess } from "../../../infrastructure/entity/interfaces/diagnosis/free-mizaj-access.interface.js";
import type { ITensiFormula } from "../../../infrastructure/entity/interfaces/diagnosis/tensi-formula.interface.js";
import type { ITensiResult } from "../../../infrastructure/entity/interfaces/diagnosis/tensi-result.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type { CreateDiagnosisForm } from "../../../infrastructure/entity/types/diagnosis/diagnosis-form.type.js";
import type { CreateTensiResult } from "../../../infrastructure/entity/types/diagnosis/tensi-result.type.js";
import { TensiResultDTO } from "../../dtos/diagnosis/tensi-result.dto.js";
import type { PointTransactionServices } from "../transaction/point-transaction.services.js";

interface SubmitTensiMeasurementRequest {
	formData: CreateDiagnosisForm;
	sistolik?: number | null;
	diastolik?: number | null;
	heartRate?: number | null;
	oxygenSaturation?: number | null;
	freeMizajToken?: string | null;
}

@injectable()
export class TensiServices {
	constructor(
		@inject(TYPES.diagnosisFormRepo)
		private diagnosisFormRepo: IDiagnosisForm,
		@inject(TYPES.tensiFormulaRepo) private tensiFormulaRepo: ITensiFormula,
		@inject(TYPES.tensiResultRepo) private tensiResultRepo: ITensiResult,
		@inject(TYPES.pointTransactionRepo)
		private pointTransactionRepo: PointTransactionServices,
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.freeMizajAccessRepo)
		private freeMizajAccessRepo: IFreeMizajAccess,
	) {}

	async submitTensiMeasurement(data: SubmitTensiMeasurementRequest) {
		try {
			const tensiCost = Number(process.env.DIAGNOSIS_COST_TENSI) || 0;

			let formUserId = data.formData.userId;

			if (data.freeMizajToken && data.freeMizajToken.trim().length > 0) {
				const freeAccess = await this.freeMizajAccessRepo.getByCode(
					data.freeMizajToken,
				);
				if (!freeAccess) {
					throw new NotFoundError("Kode Free Mizaj tidak ditemukan");
				}
				if (!freeAccess.isActive) {
					throw new NotFoundError("Kode Free Mizaj belum aktif");
				}

				if (tensiCost > 0) {
					if (freeAccess.points < tensiCost) {
						throw new InsufficientBalanceError(
							`Saldo poin pada kode Free Mizaj tidak mencukupi. Dibutuhkan ${tensiCost} poin, saldo kode ${freeAccess.points} poin`,
						);
					}

					await this.pointTransactionRepo.create({
						type: "USE",
						amount: tensiCost,
						code: freeAccess.code,
						note: `Submit diagnosis (TENSI) by Free Mizaj ${freeAccess.code}`,
						paymentStatus: "PAID",
						paymentLink: null,
						mayarTransactionId: null,
						userId: freeAccess.userId,
					});

					const newPoints = Math.max(0, freeAccess.points - tensiCost);
					await this.freeMizajAccessRepo.updatePoints(freeAccess.id, newPoints);
					if (newPoints === 0) {
						await this.freeMizajAccessRepo.updateActiveByCode(
							freeAccess.code,
							false,
						);
					}
				}

				formUserId = freeAccess.userId;
			} else {
				if (!formUserId) {
					throw new NotFoundError("UserId tidak ditemukan");
				}

				if (tensiCost > 0) {
					const user = await this.userRepo.getOne(formUserId);
					if (user.points < tensiCost) {
						throw new InsufficientBalanceError(
							`Saldo poin tidak mencukupi. Dibutuhkan ${tensiCost} poin, saldo Anda ${user.points} poin`,
						);
					}

					await this.pointTransactionRepo.create({
						type: "USE",
						amount: tensiCost,
						code: null,
						note: "Submit diagnosis Tensi",
						paymentStatus: "PAID",
						paymentLink: null,
						mayarTransactionId: null,
						userId: formUserId,
					});

					await this.userRepo.update(formUserId, {
						points: user.points - tensiCost,
					});
				}
			}

			const formOwner = await this.userRepo.getOne(formUserId);
			const form = await this.diagnosisFormRepo.create({
				name: data.formData.name,
				age: data.formData.age,
				gender: data.formData.gender,
				userId: formUserId,
				mentor: data.formData.mentor ?? formOwner.name,
				mentorWhatsapp: formOwner.phoneNumber ?? null,
				whatsapp: data.formData.whatsapp ?? null,
				complaint: data.formData.complaint ?? null,
			});

			const measurementData = {
				sistolik: data.sistolik ?? null,
				diastolik: data.diastolik ?? null,
				heartRate: data.heartRate ?? null,
				oxygenSaturation: data.oxygenSaturation ?? null,
			};

			const matchingFormula =
				await this.tensiFormulaRepo.findMatchingFormula(measurementData);

			if (!matchingFormula) {
				throw new DBError(
					"No matching tensi formula found for the provided measurements",
				);
			}

			const randomStr = crypto.randomBytes(3).toString("hex");
			const slug = `ftd-${randomStr}`;
			const createData: CreateTensiResult = {
				slug,
				sistolik: data.sistolik ?? null,
				diastolik: data.diastolik ?? null,
				heartRate: data.heartRate ?? null,
				oxygenSaturation: data.oxygenSaturation ?? null,
				formulaId: matchingFormula.id,
				formId: form.id,
			};

			const result = await this.tensiResultRepo.create(createData);
			return result.slug;
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof InsufficientBalanceError
			) {
				throw error;
			}
			throw error;
		}
	}

	// async submitTensiMeasurement(data: SubmitTensiMeasurementRequest) {
	// 	try {
	// 		// Step 0: Deduct points for tensi measurement
	// 		const tensiCost = Number(process.env.DIAGNOSIS_COST_TENSI) || 0;

	// 		// Tentukan userId form (bisa dari owner kode Free Mizaj atau dari user login)
	// 		let formUserId: string;

	// 		if (data.freeMizajToken && data.freeMizajToken.length > 0) {
	// 			// Menggunakan kode Free Mizaj
	// 			const freeAccess = await this.freeMizajAccessRepo.getByCode(
	// 				data.freeMizajToken,
	// 			);
	// 			if (!freeAccess) {
	// 				throw new NotFoundError("Kode Free Mizaj tidak ditemukan");
	// 			}
	// 			if (!freeAccess.isActive) {
	// 				throw new NotFoundError("Kode Free Mizaj belum aktif");
	// 			}
	// 			if (freeAccess.points < tensiCost) {
	// 				throw new InsufficientBalanceError(
	// 					`Saldo poin pada kode Free Mizaj tidak mencukupi. Dibutuhkan ${tensiCost} poin, saldo kode ${freeAccess.points} poin`,
	// 				);
	// 			}

	// 			await this.pointTransactionRepo.create({
	// 				type: "USE",
	// 				amount: tensiCost,
	// 				code: freeAccess.code,
	// 				note: `Submit diagnosis (TENSI) by Free Mizaj ${freeAccess.code}`,
	// 				paymentStatus: "PAID",
	// 				paymentLink: null,
	// 				mayarTransactionId: null,
	// 				userId: freeAccess.userId,
	// 			});

	// 			// Kurangi poin pada kode Free Mizaj
	// 			await this.freeMizajAccessRepo.updatePoints(
	// 				freeAccess.id,
	// 				freeAccess.points - tensiCost,
	// 			);

	// 			// Gunakan userId dari pemilik kode untuk form diagnosis
	// 			formUserId = freeAccess.userId;
	// 		} else {
	// 			// Menggunakan poin user (login)
	// 			if (!data.formData.userId) {
	// 				throw new Error("UserId tidak ditemukan");
	// 			}
	// 			const user = await this.userRepo.getOne(data.formData.userId);
	// 			if (user.points < tensiCost) {
	// 				throw new InsufficientBalanceError(
	// 					`Saldo poin tidak mencukupi. Dibutuhkan ${tensiCost} poin, saldo Anda ${user.points} poin`,
	// 				);
	// 			}

	// 			// Pemotongan poin setelah validasi saldo cukup
	// 			await this.pointTransactionRepo.create({
	// 				type: "USE",
	// 				amount: tensiCost,
	// 				code: null,
	// 				note: "Submit diagnosis Tensi",
	// 				paymentStatus: "PAID",
	// 				paymentLink: null,
	// 				mayarTransactionId: null,
	// 				userId: data.formData.userId,
	// 			});

	// 			// Update saldo user
	// 			await this.userRepo.update(data.formData.userId, {
	// 				points: user.points - tensiCost,
	// 			});

	// 			// Gunakan userId dari user login untuk form diagnosis
	// 			formUserId = data.formData.userId;
	// 		}

	// 		// Step 1: Create diagnosis form
	// 		const formOwner = await this.userRepo.getOne(formUserId);
	// 		const form = await this.diagnosisFormRepo.create({
	// 			name: data.formData.name,
	// 			age: data.formData.age,
	// 			gender: data.formData.gender,
	// 			userId: formUserId,
	// 			mentor: formOwner.name,
	// 			whatsapp: data.formData.whatsapp,
	// 			complaint: data.formData.complaint,
	// 		});

	// 		// Step 2: Find matching formula based on measurement data
	// 		const measurementData = {
	// 			sistolik: data.sistolik ?? null,
	// 			diastolik: data.diastolik ?? null,
	// 			heartRate: data.heartRate ?? null,
	// 			oxygenSaturation: data.oxygenSaturation ?? null,
	// 		};

	// 		const matchingFormula =
	// 			await this.tensiFormulaRepo.findMatchingFormula(measurementData);

	// 		if (!matchingFormula) {
	// 			throw new DBError(
	// 				"No matching tensi formula found for the provided measurements",
	// 			);
	// 		}

	// 		// Step 3: Generate slug and create tensi result
	// 		const randomStr = crypto.randomBytes(3).toString("hex");
	// 		const slug = `ftd-${randomStr}`;
	// 		const createData: CreateTensiResult = {
	// 			slug,
	// 			sistolik: data.sistolik ?? null,
	// 			diastolik: data.diastolik ?? null,
	// 			heartRate: data.heartRate ?? null,
	// 			oxygenSaturation: data.oxygenSaturation ?? null,
	// 			formulaId: matchingFormula.id,
	// 			formId: form.id,
	// 		};

	// 		const result = await this.tensiResultRepo.create(createData);

	// 		return result.slug;
	// 	} catch (error) {
	// 		if (error instanceof DBError) {
	// 			throw error;
	// 		}
	// 		throw error;
	// 	}
	// }

	async getTensiResultBySlug(slug: string) {
		try {
			const result = await this.tensiResultRepo.getBySlug(slug);

			if (!result) {
				throw new Error("Tensi result not found");
			}

			// Format menggunakan DTO untuk response yang user-friendly
			const dto = new TensiResultDTO(result);
			return dto.forApiResponse();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllTensiResults() {
		try {
			const results = await this.tensiResultRepo.getAll();
			return TensiResultDTO.forListMany(results);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
