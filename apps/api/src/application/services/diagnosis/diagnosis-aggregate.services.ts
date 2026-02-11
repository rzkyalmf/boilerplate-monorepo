import "reflect-metadata";

import { inject, injectable } from "inversify";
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
	) {
		try {
			const safeLimit = Math.min(100, Math.max(1, Math.floor(limit || 10)));
			const safePage = Math.max(1, Math.floor(page || 1));
			const skip = (safePage - 1) * safeLimit;

			const [mizaj, tensi] = await Promise.all([
				this.mizajDiagnosisResultRepo.getAllByUserIdPaginated(
					userId,
					skip,
					safeLimit,
				),
				this.tensiResultRepo.getAllByUserIdPaginated(userId, skip, safeLimit),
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
}
