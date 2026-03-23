import type { SampleItem } from "../../infrastructure/types/sample.types.js";

export class SampleDTO {
	constructor(private readonly item: SampleItem) {}

	forList() {
		return {
			id: this.item.id,
			name: this.item.name,
			createdAt: this.item.createdAt,
		};
	}
}
