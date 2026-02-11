import type { IndicationCategory } from "../../../../generated/prisma/client.js";

export class IndicationCategoryDTO {
	private category: IndicationCategory;

	constructor(category: IndicationCategory) {
		this.category = category;
	}

	/**
	 * Format untuk response API yang akan dikonsumsi frontend
	 */
	forApiResponse() {
		return {
			id: this.category.id,
			type: this.category.type,
			details: this.category.details,
		};
	}

	/**
	 * Format untuk list data
	 */
	forList() {
		return {
			id: this.category.id,
			type: this.category.type,
			details: this.category.details,
		};
	}

	/**
	 * Format untuk detail data
	 */
	forDetail() {
		return this.forApiResponse();
	}

	/**
	 * Static method untuk memformat array IndicationCategory
	 */
	static forListMany(categories: IndicationCategory[]) {
		return categories.map((category) =>
			new IndicationCategoryDTO(category).forList(),
		);
	}
}
