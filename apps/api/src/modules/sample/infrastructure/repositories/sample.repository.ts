import * as crypto from "node:crypto";
import type {
	CreateSampleInput,
	SampleItem,
	SampleListFilters,
	UpdateSampleInput,
} from "../types/sample.types.js";

export class SampleRepository {
	private readonly items: SampleItem[] = [
		{
			id: "sample-template",
			name: "Feature Template API",
			createdAt: new Date().toISOString(),
		},
	];

	findAll(filters: SampleListFilters = {}): SampleItem[] {
		let items = this.items;

		if (filters.search) {
			const keyword = filters.search.toLowerCase();
			items = items.filter((item) => item.name.toLowerCase().includes(keyword));
		}

		const start = filters.offset ?? 0;
		const end = filters.limit ? start + filters.limit : undefined;
		return items.slice(start, end);
	}

	create(input: CreateSampleInput): SampleItem {
		const item: SampleItem = {
			id: crypto.randomUUID(),
			name: input.name,
			createdAt: new Date().toISOString(),
		};
		this.items.push(item);
		return item;
	}

	findOne(id: string): SampleItem | null {
		const item = this.items.find((sampleItem) => sampleItem.id === id);
		return item ?? null;
	}

	update(id: string, input: UpdateSampleInput): SampleItem | null {
		const index = this.items.findIndex((sampleItem) => sampleItem.id === id);
		if (index === -1) {
			return null;
		}

		const current = this.items[index];
		const next: SampleItem = {
			...current,
			...input,
		};
		this.items[index] = next;
		return next;
	}

	delete(id: string): boolean {
		const index = this.items.findIndex((sampleItem) => sampleItem.id === id);
		if (index === -1) {
			return false;
		}
		this.items.splice(index, 1);
		return true;
	}
}
