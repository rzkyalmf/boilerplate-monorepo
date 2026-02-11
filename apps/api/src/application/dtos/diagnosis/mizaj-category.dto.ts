import type { MizajCategory } from "../../../../generated/prisma/client.js";

export class MizajCategoryDTO {
	private category: MizajCategory;

	constructor(category: MizajCategory) {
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
	 * Static method untuk memformat array MizajCategory
	 */
	static forListMany(categories: MizajCategory[]) {
		return categories.map((category) =>
			new MizajCategoryDTO(category).forList(),
		);
	}
}
