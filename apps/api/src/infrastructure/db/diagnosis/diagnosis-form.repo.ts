import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	AgeCategory,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type {
	CreateDiagnosisForm,
	UpdateDiagnosisForm,
} from "../../entity/types/diagnosis/diagnosis-form.type.js";

@injectable()
export class DiagnosisFormRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}
	async create(data: CreateDiagnosisForm) {
		try {
			// Validasi rentang usia
			if (data.age < 1 || data.age > 100) {
				throw new Error(
					`Invalid age range: ${data.age}. Age must be between 1-100 years.`,
				);
			}

			// Tentukan kategori: 1-15 = anak-anak, 16-75 = dewasa
			const ageCategory =
				data.age <= 15 ? AgeCategory.CHILD : AgeCategory.ADULT;

			const newDiagnosisForm = await this.prisma.diagnosisForm.create({
				data: {
					...data,
					ageCategory,
				},
			});

			return newDiagnosisForm;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create diagnosis form in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating diagnosis form",
			);
		}
	}

	async update(id: string, data: UpdateDiagnosisForm) {
		try {
			const updatedDiagnosisForm = await this.prisma.diagnosisForm.update({
				where: { id },
				data,
			});

			return updatedDiagnosisForm;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to update diagnosis form in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating diagnosis form",
			);
		}
	}

	async getOneWithDiseases(id: string) {
		try {
			if (!id || id.trim().length === 0) return null;

			const form = await this.prisma.diagnosisForm.findUnique({
				where: { id },
				include: { diseases: true },
			});

			return form;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getOneWithDiseases failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get diagnosis form with diseases from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while getting diagnosis form with diseases",
			);
		}
	}

	async attachDiseases(formId: string, diseaseIds: string[]) {
		try {
			if (!formId || !Array.isArray(diseaseIds) || diseaseIds.length === 0) {
				return;
			}

			await this.prisma.diagnosisForm.update({
				where: { id: formId },
				data: {
					diseases: {
						connect: diseaseIds.map((id) => ({ id })),
					},
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.attachDiseases failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to attach diseases to diagnosis form in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while attaching diseases to diagnosis form",
			);
		}
	}

	async setDiseases(formId: string, diseaseIds: string[]) {
		try {
			// Pastikan form ada terlebih dahulu agar tidak memicu P2025 yang membingungkan
			const form = await this.prisma.diagnosisForm.findUnique({
				where: { id: formId },
				select: { id: true },
			});
			if (!form) {
				throw new DBError("Diagnosis form not found");
			}

			const uniqueIds = Array.from(
				new Set((diseaseIds ?? []).filter((id) => !!id && id.length > 0)),
			);

			// Jika kosong, detach semua diseases dengan aman
			if (uniqueIds.length === 0) {
				await this.prisma.diagnosisForm.update({
					where: { id: formId },
					data: { diseases: { set: [] } },
				});
				return;
			}

			// Ambil hanya disease yang benar-benar ada untuk menghindari P2025
			const existing = await this.prisma.disease.findMany({
				where: { id: { in: uniqueIds } },
				select: { id: true },
			});
			const existingIds = existing.map((d) => d.id);

			// Lakukan set hanya terhadap id yang valid; yang tidak ada akan diabaikan
			await this.prisma.diagnosisForm.update({
				where: { id: formId },
				data: {
					diseases: {
						set: existingIds.map((id) => ({ id })),
					},
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.setDiseases failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to set diseases for diagnosis form in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while setting diseases for diagnosis form",
			);
		}
	}

	async removeFilePathReferencesByUser(userId: string, path: string) {
		try {
			if (!userId || !path || path.trim().length === 0) return false;

			// Cari form milik user yang memiliki path ini sebagai attachment atau tonguePhoto
			const form = await this.prisma.diagnosisForm.findFirst({
				where: {
					userId,
					OR: [{ tonguePhotoPath: path }, { attachmentPaths: { has: path } }],
				},
				select: { id: true, tonguePhotoPath: true, attachmentPaths: true },
			});

			if (!form) return false;

			const updates: {
				tonguePhotoPath?: string | null;
				attachmentPaths?: string[];
			} = {};
			if (form.tonguePhotoPath === path) {
				updates.tonguePhotoPath = null; // kosongkan path foto lidah
			}
			if (
				Array.isArray(form.attachmentPaths) &&
				form.attachmentPaths.length > 0
			) {
				updates.attachmentPaths = form.attachmentPaths.filter(
					(p) => p !== path,
				);
			}

			await this.prisma.diagnosisForm.update({
				where: { id: form.id },
				data: updates,
			});

			return true;
		} catch (error) {
			console.error(
				`${this.constructor.name}.removeFilePathReferencesByUser failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to remove file path references from diagnosis form",
				);
			}
			throw new DBError(
				"Unexpected error occurred while removing file path references from diagnosis form",
			);
		}
	}
}
