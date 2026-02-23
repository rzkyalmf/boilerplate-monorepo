import "reflect-metadata";

import { inject, injectable } from "inversify";
import { DiagnosisMethod } from "../../../../generated/prisma/client.js";
import { DBError } from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IMizajDiagnosisResult } from "../../../infrastructure/entity/interfaces/diagnosis/mizaj-diagnosis-result.interface.js";
import type { ITensiResult } from "../../../infrastructure/entity/interfaces/diagnosis/tensi-result.interface.js";
import { DiagnosisResultDTO } from "../../dtos/diagnosis/diagnosis-result.dto.js";
import { TensiResultDTO } from "../../dtos/diagnosis/tensi-result.dto.js";

@injectable()
export class DiagnosisAggregateServices {
	constructor(
		@inject(TYPES.mizajDiagnosisResultRepo)
		private mizajDiagnosisResultRepo: IMizajDiagnosisResult,
		@inject(TYPES.tensiResultRepo) private tensiResultRepo: ITensiResult,
	) {}

	async getAllDiagnosesByUserId(userId: string) {
		try {
			const [mizaj, tensi] = await Promise.all([
				this.mizajDiagnosisResultRepo.getAllByUserId(userId),
				this.tensiResultRepo.getAllByUserId(userId),
			]);

			return {
				mizajResults: DiagnosisResultDTO.forMinimalListMany(mizaj),
				tensiResults: TensiResultDTO.forMinimalListMany(tensi),
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllDiagnosesByUserIdPaginated(
		userId: string,
		page: number,
		limit: number,
		method?: string,
		search?: string,
	) {
		try {
			const safeLimit = Math.min(100, Math.max(1, Math.floor(limit || 10)));
			const safePage = Math.max(1, Math.floor(page || 1));
			const skip = (safePage - 1) * safeLimit;

			// If method is provided, filter based on it
			// If method is 'tensi', fetch only tensi
			// If method is 'mizaj', fetch only mizaj (assuming non-tensi is mizaj for now, or check method value)
			// But the original implementation fetched both.
			// Let's implement filtering logic.

			let fetchMizaj = true;
			let fetchTensi = true;

			if (method) {
				if (method === DiagnosisMethod.TENSI) {
					fetchMizaj = false;
				} else if (method === DiagnosisMethod.SOAL) {
					fetchTensi = false;
				}
			}

			const mizajPromise = fetchMizaj
				? this.mizajDiagnosisResultRepo.getAllByUserIdPaginated(
						userId,
						skip,
						safeLimit,
						method,
						search,
					)
				: Promise.resolve([]);

			const tensiPromise = fetchTensi
				? this.tensiResultRepo.getAllByUserIdPaginated(
						userId,
						skip,
						safeLimit,
						search,
					)
				: Promise.resolve([]);

			const [mizaj, tensi] = await Promise.all([mizajPromise, tensiPromise]);

			return {
				mizajResults: DiagnosisResultDTO.forMinimalListMany(mizaj),
				tensiResults: TensiResultDTO.forMinimalListMany(tensi),
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
