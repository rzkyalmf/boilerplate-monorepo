import "reflect-metadata";

import { inject, injectable } from "inversify";
import type { NonMedicalIndicationType } from "../../../../generated/prisma/client.js";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IIndicationCategory } from "../../../infrastructure/entity/interfaces/diagnosis/indication-category.interface.js";
import type { UpdateIndicationCategory } from "../../../infrastructure/entity/types/diagnosis/indication-category.type.js";
import { IndicationCategoryDTO } from "../../dtos/diagnosis/indication-category.dto.js";

@injectable()
export class IndicationCategoryServices {
	constructor(
		@inject(TYPES.indicationCategoryRepo)
		private indicationCategoryRepo: IIndicationCategory,
	) {}

	async getAllIndicationCategories() {
		try {
			const categories = await this.indicationCategoryRepo.getAll();
			return IndicationCategoryDTO.forListMany(categories);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getIndicationCategoryById(id: string) {
		try {
			const category = await this.indicationCategoryRepo.getOne(id);

			if (!category) {
				throw new NotFoundError(`Indication category with id ${id} not found`);
			}

			return new IndicationCategoryDTO(category).forDetail();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async getIndicationCategoryByType(type: NonMedicalIndicationType) {
		try {
			const category = await this.indicationCategoryRepo.getByType(type);
			if (!category) {
				throw new NotFoundError(
					`Indication category with type ${type} not found`,
				);
			}
			return new IndicationCategoryDTO(category).forDetail();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async updateIndicationCategory(id: string, data: UpdateIndicationCategory) {
		try {
			const updatedCategory = await this.indicationCategoryRepo.update(
				id,
				data,
			);
			return new IndicationCategoryDTO(updatedCategory).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
