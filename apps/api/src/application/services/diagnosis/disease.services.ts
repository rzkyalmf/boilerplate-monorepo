import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IDisease } from "../../../infrastructure/entity/interfaces/diagnosis/disease.interface.js";
import type {
	CreateDisease,
	UpdateDisease,
} from "../../../infrastructure/entity/types/diagnosis/disease.type.js";
import { DiseaseDTO } from "../../dtos/diagnosis/disease.dto.js";

@injectable()
export class DiseaseServices {
	constructor(@inject(TYPES.diseaseRepo) private diseaseRepo: IDisease) {}

	async getAllDiseases() {
		try {
			const diseasesWithCount = await this.diseaseRepo.getAllWithFormCount();
			return DiseaseDTO.forListManyWithPatientCount(diseasesWithCount);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async createDisease(data: CreateDisease) {
		try {
			const disease = await this.diseaseRepo.create(data);
			return new DiseaseDTO(disease).forApiResponse();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getDiseaseById(id: string) {
		try {
			const disease = await this.diseaseRepo.getOne(id);
			if (!disease) throw new NotFoundError("Disease not found");
			return new DiseaseDTO(disease).forApiResponse();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async updateDisease(id: string, data: UpdateDisease) {
		try {
			const updated = await this.diseaseRepo.update(id, data);
			return new DiseaseDTO(updated).forApiResponse();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async deleteDisease(id: string) {
		try {
			await this.diseaseRepo.delete(id);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}
}
