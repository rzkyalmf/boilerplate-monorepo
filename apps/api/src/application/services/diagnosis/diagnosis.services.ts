import * as crypto from "node:crypto";
import { inject, injectable } from "inversify";
import "reflect-metadata";

import type {
	DiagnosisMethod,
	MizajType,
} from "../../../../generated/prisma/client.js";
import {
	JiwaDominantType,
	NonMedicalIndicationType,
} from "../../../../generated/prisma/client.js";
import type { DiagnosisChoiceRepository } from "../../../infrastructure/db/diagnosis/diagnosis-choice.repo.js";
import type { IndicationCategoryRepository } from "../../../infrastructure/db/mizaj/indication-category.repo.js";
import {
	DBError,
	InsufficientBalanceError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IDiagnosisForm } from "../../../infrastructure/entity/interfaces/diagnosis/diagnosis-form.interface.js";
import type { IDiagnosisQuestion } from "../../../infrastructure/entity/interfaces/diagnosis/diagnosis-question.interface.js";
import type { IFreeMizajAccess } from "../../../infrastructure/entity/interfaces/diagnosis/free-mizaj-access.interface.js";
import type { IMizajCategory } from "../../../infrastructure/entity/interfaces/diagnosis/mizaj-category.interface.js";
import type { IMizajDiagnosisResult } from "../../../infrastructure/entity/interfaces/diagnosis/mizaj-diagnosis-result.interface.js";
import type { ITreatmentFormula } from "../../../infrastructure/entity/interfaces/diagnosis/treatment-formula.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type {
	CreateDiagnosisForm,
	UpdateDiagnosisForm,
} from "../../../infrastructure/entity/types/diagnosis/diagnosis-form.type.js";
import type { UpdateMizajDiagnosisResult } from "../../../infrastructure/entity/types/diagnosis/mizaj-diagnosis-result.type.js";
import { StorageServices } from "../../communications/storage/storage.services.js";
import { DiagnosisResultDTO } from "../../dtos/diagnosis/diagnosis-result.dto.js";
import type { IJWT } from "../../security/jwt/interfaces/jwt.interface.js";
import type { PointTransactionServices } from "../transaction/point-transaction.services.js";

interface SubmitDiagnosisRequest {
	formData: CreateDiagnosisForm;
	answers: {
		questionId: string;
		choiceId: string;
	}[];
	diseaseIds?: string[];
	method: string;
	token: string;
	tonguePhoto?: File;
	attachments?: File | File[];
}

@injectable()
export class DiagnosisServices {
	constructor(
		@inject(TYPES.diagnosisQuestionRepo)
		private diagnosisQuestionRepo: IDiagnosisQuestion,
		@inject(TYPES.diagnosisChoiceRepo)
		private diagnosisChoiceRepo: DiagnosisChoiceRepository,
		@inject(TYPES.mizajDiagnosisResultRepo)
		private mizajDiagnosisResultRepo: IMizajDiagnosisResult,
		@inject(TYPES.diagnosisFormRepo) private diagnosisFormRepo: IDiagnosisForm,
		@inject(TYPES.mizajCategoryRepo) private mizajCategoryRepo: IMizajCategory,
		@inject(TYPES.indicationCategoryRepo)
		private indicationCategoryRepo: IndicationCategoryRepository,
		@inject(TYPES.pointTransactionRepo)
		private pointTransactionRepo: PointTransactionServices,
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.freeMizajAccessRepo)
		private freeMizajAccessRepo: IFreeMizajAccess,
		@inject(StorageServices) private storageServices: StorageServices,
		@inject(TYPES.treatmentFormulaRepo)
		private treatmentFormulaRepo: ITreatmentFormula,
		@inject(TYPES.jwt) private jwt: IJWT,
	) {}

	async submitDiagnosis(data: SubmitDiagnosisRequest) {
		try {
			// Validasi konfigurasi biaya diagnosis
			const requiredPoints = Number(process.env.DIAGNOSIS_COST_SOAL) || 0;

			const payload = await this.jwt.verifyDiagnosis(data.token);
			const freeAccess = await this.freeMizajAccessRepo.getByCode(payload.code);

			if (!freeAccess) {
				throw new NotFoundError("Kode Free Mizaj tidak ditemukan");
			}

			if (!freeAccess.isActive) {
				throw new NotFoundError("Kode Free Mizaj belum aktif");
			}

			if (freeAccess.points < requiredPoints) {
				throw new InsufficientBalanceError(
					`Saldo poin pada kode Free Mizaj tidak mencukupi. Dibutuhkan ${requiredPoints} poin, saldo kode ${freeAccess.points} poin`,
				);
			}

			await this.pointTransactionRepo.create({
				type: "USE",
				amount: requiredPoints,
				code: freeAccess.code,
				note: `Submit diagnosis (${data.method}) for patient ${data.formData.name}`,
				paymentStatus: "PAID",
				paymentLink: null,
				mayarTransactionId: null,
				userId: freeAccess.userId,
			});

			// Kurangi poin pada kode Free Mizaj dan nonaktifkan otomatis jika poin habis
			const newPoints = Math.max(0, freeAccess.points - requiredPoints);
			await this.freeMizajAccessRepo.updatePoints(freeAccess.id, newPoints);
			if (newPoints === 0) {
				await this.freeMizajAccessRepo.updateActiveByCode(
					freeAccess.code,
					false,
				);
			}

			// Upload files (tongue photo and attachments) if provided
			let tonguePhotoPath: string | null = null;
			const attachmentPaths: string[] = [];
			const folder = `diagnosis/${freeAccess.userId}`;

			if (data.tonguePhoto?.name) {
				const originalName = (data.tonguePhoto as File).name.replace(
					/\s+/g,
					"_",
				);
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;
				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: data.tonguePhoto as File,
					folder,
				});
				tonguePhotoPath = `${folder}/${uniqueKey}`;
			}

			const attachmentFiles = Array.isArray(data.attachments)
				? (data.attachments as File[])
				: data.attachments
					? [data.attachments as File]
					: [];

			for (const f of attachmentFiles) {
				if (f?.name) {
					const originalName = f.name.replace(/\s+/g, "_");
					const uniqueKey = `${crypto
						.randomBytes(4)
						.toString("hex")}-${originalName}`;
					await this.storageServices.uploadFile({
						key: uniqueKey,
						body: f,
						folder,
					});
					attachmentPaths.push(`${folder}/${uniqueKey}`);
				}
			}

			// Step 1: Create form
			const formOwner = await this.userRepo.getOne(freeAccess.userId);
			const form = await this.diagnosisFormRepo.create({
				name: data.formData.name,
				age: data.formData.age,
				gender: data.formData.gender,
				userId: freeAccess.userId,
				mentor: data.formData.mentor ?? formOwner.name,
				mentorWhatsapp: formOwner.phoneNumber ?? undefined,
				whatsapp: data.formData.whatsapp,
				complaint: data.formData.complaint,
				treatment: data.formData.treatment,
				season: data.formData.season,
				province: data.formData.province,
				maritalStatus: data.formData.maritalStatus,
				childrenCount: data.formData.childrenCount,
				tonguePhotoPath: tonguePhotoPath ?? "",
				attachmentPaths: attachmentPaths.length > 0 ? attachmentPaths : [],
			});

			// Attach diseases if provided
			if (
				data.diseaseIds &&
				Array.isArray(data.diseaseIds) &&
				data.diseaseIds.length > 0
			) {
				await this.diagnosisFormRepo.attachDiseases(form.id, data.diseaseIds);
			}

			// Step 2: Kalkulasi Mizaj type, Jiwa dominant type, dan indication
			// Hitung setiap tipe mizaj
			let panasKeringCount = 0;
			let panasLembabCount = 0;
			let dinginKeringCount = 0;
			let dinginLembabCount = 0;

			for (const answer of data.answers) {
				const choice = await this.diagnosisChoiceRepo.getById(answer.choiceId);
				if (choice?.mizajCategory?.type) {
					const mizajType = choice.mizajCategory.type;
					if (mizajType === "PANAS_KERING") panasKeringCount++;
					else if (mizajType === "PANAS_LEMBAB") panasLembabCount++;
					else if (mizajType === "DINGIN_KERING") dinginKeringCount++;
					else if (mizajType === "DINGIN_LEMBAB") dinginLembabCount++;
				}
			}

			// Tentukan mizaj dominan berdasarkan nilai tertinggi
			let dominantMizaj: MizajType;
			const maxCount = Math.max(
				panasKeringCount,
				panasLembabCount,
				dinginKeringCount,
				dinginLembabCount,
			);

			if (panasKeringCount === maxCount) {
				dominantMizaj = "PANAS_KERING";
			} else if (panasLembabCount === maxCount) {
				dominantMizaj = "PANAS_LEMBAB";
			} else if (dinginKeringCount === maxCount) {
				dominantMizaj = "DINGIN_KERING";
			} else {
				dominantMizaj = "DINGIN_LEMBAB";
			}

			// Kalkulasi jiwa dominan - hanya dari soal kategori JIWA
			let jiwaPanasCount = 0;
			let jiwaDinginCount = 0;

			for (const answer of data.answers) {
				// Ambil question untuk cek category
				const question = await this.diagnosisQuestionRepo.getById(
					answer.questionId,
				);

				// Hanya proses jika question category adalah JIWA
				if (question?.category === "JIWA") {
					const choice = await this.diagnosisChoiceRepo.getById(
						answer.choiceId,
					);
					if (choice?.mizajCategory?.type) {
						const mizajType = choice.mizajCategory.type;
						if (mizajType === "PANAS_KERING" || mizajType === "PANAS_LEMBAB") {
							jiwaPanasCount++;
						} else if (
							mizajType === "DINGIN_KERING" ||
							mizajType === "DINGIN_LEMBAB"
						) {
							jiwaDinginCount++;
						}
					}
				}
			}

			// Tentukan jiwa dominan berdasarkan hitungan
			let dominantJiwa: JiwaDominantType;

			if (jiwaPanasCount > jiwaDinginCount) {
				dominantJiwa = JiwaDominantType.PANAS;
			} else if (jiwaDinginCount > jiwaPanasCount) {
				dominantJiwa = JiwaDominantType.DINGIN;
			} else {
				dominantJiwa = JiwaDominantType.SEIMBANG;
			}

			// Kalkulasi indication
			let indicationType: NonMedicalIndicationType;

			if (dominantJiwa === JiwaDominantType.SEIMBANG) {
				indicationType = NonMedicalIndicationType.NETRAL;
			} else if (
				(dominantMizaj === "PANAS_KERING" ||
					dominantMizaj === "PANAS_LEMBAB") &&
				dominantJiwa === JiwaDominantType.PANAS
			) {
				indicationType = NonMedicalIndicationType.INTERNAL;
			} else if (
				(dominantMizaj === "DINGIN_KERING" ||
					dominantMizaj === "DINGIN_LEMBAB") &&
				dominantJiwa === JiwaDominantType.DINGIN
			) {
				indicationType = NonMedicalIndicationType.INTERNAL;
			} else {
				indicationType = NonMedicalIndicationType.EXTERNAL;
			}

			const mizajCategory =
				await this.mizajCategoryRepo.getByType(dominantMizaj);
			const indicationCategory =
				await this.indicationCategoryRepo.getByType(indicationType);

			if (!mizajCategory) {
				throw new Error(`Mizaj category with type ${dominantMizaj} not found`);
			}

			if (!indicationCategory) {
				throw new Error(
					`Indication category with type ${indicationType} not found`,
				);
			}

			// Step 3: Generate slug and create result
			const randomStr = crypto.randomBytes(3).toString("hex");
			const slug = `fqd-${randomStr}`;
			const result = await this.mizajDiagnosisResultRepo.create({
				slug: slug,
				method: data.method as DiagnosisMethod,
				formId: form.id,
				diseaseFormulas: null,
				diseaseDetails: null,
				mizajCategoryId: mizajCategory.id,
				mizajCategoryDetails: mizajCategory.details,
				jiwaDominantType: dominantJiwa,
				indicationCategoryId: indicationCategory.id,
				indicationCategoryDetails: indicationCategory.details,
			});

			// Step 4: Return result.slug
			return result.slug;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllDiagnosisResults() {
		try {
			const results = await this.mizajDiagnosisResultRepo.getAll();
			return DiagnosisResultDTO.forListMany(results);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllDiagnosisResultsPaginated(
		page: number,
		limit: number,
		search?: string,
		mentorEmail?: string,
	) {
		try {
			const safeLimit = Math.min(100, Math.max(1, Math.floor(limit || 10)));
			const safePage = Math.max(1, Math.floor(page || 1));
			const skip = (safePage - 1) * safeLimit;
			let mentorId: string | undefined;
			if (mentorEmail) {
				const user = await this.userRepo.checkEmailExists(
					mentorEmail.toLowerCase(),
				);
				if (!user) {
					return [];
				}
				mentorId = user.id;
			}
			const results = await this.mizajDiagnosisResultRepo.getAllPaginated(
				skip,
				safeLimit,
				search,
				mentorId,
			);
			return DiagnosisResultDTO.forListMany(results);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getDiagnosisBySlug(slug: string) {
		try {
			const result = await this.mizajDiagnosisResultRepo.getBySlug(slug);

			if (!result) {
				throw new Error("Diagnosis not found");
			}

			// Format menggunakan DTO untuk response yang user-friendly
			const dto = new DiagnosisResultDTO(result);
			return dto.forDetailResult();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async removeFilePathReferencesByUser(userId: string, path: string) {
		try {
			const cleaned =
				await this.diagnosisFormRepo.removeFilePathReferencesByUser(
					userId,
					path,
				);
			return cleaned;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getTopUsersByPatientCount(limit = 5) {
		try {
			return await this.diagnosisFormRepo.getTopUsersByPatientCount(limit);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async updateDiagnosisForm(
		slug: string,
		dataForm: UpdateDiagnosisForm,
		dataResult: UpdateMizajDiagnosisResult,
		diseaseIds?: string[],
		tonguePhoto?: File,
		attachments?: File | File[],
	) {
		try {
			const getForm = await this.mizajDiagnosisResultRepo.getBySlug(slug);
			if (!getForm) throw new Error("Diagnosis form not found");

			const existingForm = getForm.form;
			const formId = existingForm.id;
			const formOwnerUserId = existingForm.userId;

			const folder = `diagnosis/${formOwnerUserId}`;

			const payload: UpdateDiagnosisForm = {}; // ← mulai dari kosong

			// ===========================
			// 1. UPDATE FOTO LIDAH
			// ===========================
			if (tonguePhoto?.name) {
				const originalName = tonguePhoto.name.replace(/\s+/g, "_");
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;

				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: tonguePhoto,
					folder,
				});

				payload.tonguePhotoPath = `${folder}/${uniqueKey}`;
			} else {
				payload.tonguePhotoPath = existingForm.tonguePhotoPath;
			}

			// ===========================
			// 2. UPDATE ATTACHMENTS
			// ===========================
			const files = Array.isArray(attachments)
				? attachments.filter((f) => f?.name)
				: attachments?.name
					? [attachments]
					: [];

			if (files.length > 0) {
				const uploaded: string[] = [];

				for (const f of files) {
					const originalName = f.name.replace(/\s+/g, "_");
					const uniqueKey = `${crypto
						.randomBytes(4)
						.toString("hex")}-${originalName}`;

					await this.storageServices.uploadFile({
						key: uniqueKey,
						body: f,
						folder,
					});

					uploaded.push(`${folder}/${uniqueKey}`);
				}

				payload.attachmentPaths = uploaded;
			} else {
				payload.attachmentPaths = existingForm.attachmentPaths;
			}

			// ===========================
			// 3. SET FIELD NORMAL
			// ===========================
			Object.assign(payload, dataForm);

			await this.diagnosisFormRepo.update(formId, payload);

			if (Array.isArray(diseaseIds)) {
				await this.diagnosisFormRepo.setDiseases(formId, diseaseIds);
			}

			await this.mizajDiagnosisResultRepo.update(slug, dataResult);

			return;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async assignDiseaseFormulasByFormId(slug: string, formulaId: string) {
		try {
			const found = await this.treatmentFormulaRepo.getOne(formulaId);
			if (!found) throw new Error("Formula not found");

			await this.mizajDiagnosisResultRepo.updateByFormId(slug, {
				diseaseFormulas: found.name,
				diseaseDetails: found.description,
			});

			return;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
