import "reflect-metadata";

import { inject, injectable } from "inversify";
import type { MizajType } from "../../../../generated/prisma/client.js";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IMizajCategory } from "../../../infrastructure/entity/interfaces/diagnosis/mizaj-category.interface.js";
import type { UpdateMizajCategory } from "../../../infrastructure/entity/types/diagnosis/mizaj-category.type.js";
import { MizajCategoryDTO } from "../../dtos/diagnosis/mizaj-category.dto.js";

@injectable()
export class MizajCategoryServices {
	constructor(
		@inject(TYPES.mizajCategoryRepo) private mizajCategoryRepo: IMizajCategory,
	) {}

	async getAllMizajCategories() {
		try {
			const categories = await this.mizajCategoryRepo.getAll();
			return MizajCategoryDTO.forListMany(categories);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getMizajCategoryById(id: string) {
		try {
			const category = await this.mizajCategoryRepo.getOne(id);

			if (!category) {
				throw new NotFoundError(`Mizaj category with id ${id} not found`);
			}

			return new MizajCategoryDTO(category).forDetail();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async getMizajCategoryByType(type: MizajType) {
		try {
			const category = await this.mizajCategoryRepo.getByType(type);
			if (!category) {
				throw new NotFoundError("Mizaj category not found");
			}
			return new MizajCategoryDTO(category).forDetail();
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async updateMizajCategory(id: string, data: UpdateMizajCategory) {
		try {
			const updatedCategory = await this.mizajCategoryRepo.update(id, data);
			return new MizajCategoryDTO(updatedCategory).forDetail();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
