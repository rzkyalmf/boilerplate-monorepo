const path = require("node:path");

function buildModuleStyleFiles({
	rootDir,
	apiRoot,
	moduleName,
	modulePascal,
	moduleCamel,
	routePath,
}) {
	const moduleRoot = path.join(apiRoot, "modules", moduleName);
	const routeExportName = `${moduleCamel}Routes`;
	return [
		{
			filePath: path.join(
				moduleRoot,
				"infrastructure",
				"types",
				`${moduleName}.types.ts`,
			),
			content: `export type ${modulePascal}Item = {
	id: string;
	name: string;
	createdAt: string;
};

export type Create${modulePascal}Input = {
	name: string;
};

export type Update${modulePascal}Input = Partial<Create${modulePascal}Input>;

export type ${modulePascal}ListFilters = {
	search?: string;
	limit?: number;
	offset?: number;
};
`,
		},
		{
			filePath: path.join(
				moduleRoot,
				"infrastructure",
				"repositories",
				`${moduleName}.repository.ts`,
			),
			content: `import * as crypto from "node:crypto";
import type {
	Create${modulePascal}Input,
	${modulePascal}ListFilters,
	${modulePascal}Item,
	Update${modulePascal}Input,
} from "../types/${moduleName}.types.js";

export class ${modulePascal}Repository {
	private readonly items: ${modulePascal}Item[] = [];

	findAll(filters: ${modulePascal}ListFilters = {}): ${modulePascal}Item[] {
		let items = this.items;

		if (filters.search) {
			const keyword = filters.search.toLowerCase();
			items = items.filter((item) => item.name.toLowerCase().includes(keyword));
		}

		const start = filters.offset ?? 0;
		const end = filters.limit ? start + filters.limit : undefined;
		return items.slice(start, end);
	}

	create(input: Create${modulePascal}Input): ${modulePascal}Item {
		const item: ${modulePascal}Item = {
			id: crypto.randomUUID(),
			name: input.name,
			createdAt: new Date().toISOString(),
		};
		this.items.push(item);
		return item;
	}

	findOne(id: string): ${modulePascal}Item | null {
		const item = this.items.find((storedItem) => storedItem.id === id);
		return item ?? null;
	}

	update(id: string, input: Update${modulePascal}Input): ${modulePascal}Item | null {
		const index = this.items.findIndex((storedItem) => storedItem.id === id);
		if (index === -1) {
			return null;
		}

		const current = this.items[index];
		const next: ${modulePascal}Item = {
			...current,
			...input,
		};
		this.items[index] = next;
		return next;
	}

	delete(id: string): boolean {
		const index = this.items.findIndex((storedItem) => storedItem.id === id);
		if (index === -1) {
			return false;
		}
		this.items.splice(index, 1);
		return true;
	}
}
`,
		},
		{
			filePath: path.join(
				moduleRoot,
				"application",
				"dtos",
				`${moduleName}.dto.ts`,
			),
			content: `import type { ${modulePascal}Item } from "../../infrastructure/types/${moduleName}.types.js";

export class ${modulePascal}DTO {
	constructor(private readonly item: ${modulePascal}Item) {}

	forList() {
		return {
			id: this.item.id,
			name: this.item.name,
			createdAt: this.item.createdAt,
		};
	}
}
`,
		},
		{
			filePath: path.join(
				moduleRoot,
				"application",
				"services",
				`${moduleName}.service.ts`,
			),
			content: `import { NotFoundError } from "../../../../shared/errors/app-error.js";
import { ${modulePascal}DTO } from "../dtos/${moduleName}.dto.js";
import type { ${modulePascal}Repository } from "../../infrastructure/repositories/${moduleName}.repository.js";
import type {
	Create${modulePascal}Input,
	${modulePascal}ListFilters,
	Update${modulePascal}Input,
} from "../../infrastructure/types/${moduleName}.types.js";

export class ${modulePascal}Service {
	constructor(private readonly repository: ${modulePascal}Repository) {}

	getAll(filters: ${modulePascal}ListFilters = {}) {
		return this.repository
			.findAll(filters)
			.map((item) => new ${modulePascal}DTO(item).forList());
	}

	create(input: Create${modulePascal}Input) {
		const item = this.repository.create(input);
		return new ${modulePascal}DTO(item).forList();
	}

	getOne(id: string) {
		const item = this.repository.findOne(id);
		if (!item) {
			throw new NotFoundError("${modulePascal} tidak ditemukan");
		}
		return new ${modulePascal}DTO(item).forList();
	}

	update(id: string, input: Update${modulePascal}Input) {
		const item = this.repository.update(id, input);
		if (!item) {
			throw new NotFoundError("${modulePascal} tidak ditemukan");
		}
		return new ${modulePascal}DTO(item).forList();
	}

	delete(id: string) {
		const isDeleted = this.repository.delete(id);
		if (!isDeleted) {
			throw new NotFoundError("${modulePascal} tidak ditemukan");
		}
	}
}
`,
		},
		{
			filePath: path.join(
				moduleRoot,
				"presentation",
				`${moduleName}.routes.ts`,
			),
			content: `import { Elysia, t } from "elysia";
import { ${modulePascal}Service } from "../application/services/${moduleName}.service.js";
import { ${modulePascal}Repository } from "../infrastructure/repositories/${moduleName}.repository.js";

const ${moduleCamel}Service = new ${modulePascal}Service(new ${modulePascal}Repository());

export const ${routeExportName} = new Elysia({ prefix: "/${routePath}" })
	.get("/", ({ query, set }) => {
		const search =
			typeof query.search === "string" && query.search.trim()
				? query.search.trim()
				: undefined;
		const limit =
			typeof query.limit === "string"
				? Number.parseInt(query.limit, 10)
				: undefined;
		const offset =
			typeof query.offset === "string"
				? Number.parseInt(query.offset, 10)
				: undefined;

		const data = ${moduleCamel}Service.getAll({
			search,
			limit: Number.isNaN(limit) ? undefined : limit,
			offset: Number.isNaN(offset) ? undefined : offset,
		});
		set.status = 200;
		return {
			status: "success",
			message: "Template module ${moduleName} siap dipakai",
			data,
		};
	})
	.get("/:id", ({ params, set }) => {
		const data = ${moduleCamel}Service.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengambil detail data ${moduleName}",
			data,
		};
	})
	.post(
		"/",
		({ body, set }) => {
			const item = ${moduleCamel}Service.create({
				name: body.name,
			});
			set.status = 201;
			return {
				status: "success",
				message: "Berhasil menambah data ${moduleName}",
				data: item,
			};
		},
		{
			body: t.Object({
				name: t.String({ minLength: 1 }),
			}),
		},
	)
	.patch(
		"/:id",
		({ params, body, set }) => {
			const hasAnyField = body.name !== undefined;
			if (!hasAnyField) {
				set.status = 400;
				return {
					status: "error",
					message: "Tidak ada field yang diupdate",
				};
			}

			const data = ${moduleCamel}Service.update(params.id, {
				name: body.name,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil mengubah data ${moduleName}",
				data,
			};
		},
		{
			body: t.Object({
				name: t.Optional(t.String({ minLength: 1 })),
			}),
		},
	)
	.delete("/:id", ({ params, set }) => {
		${moduleCamel}Service.delete(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil menghapus data ${moduleName}",
		};
	});
`,
		},
		{
			filePath: path.join(moduleRoot, "index.ts"),
			content: `export * from "./presentation/${moduleName}.routes.js";
`,
		},
		{
			filePath: path.join(
				rootDir,
				"apps",
				"api",
				"tests",
				`${moduleName}.service.test.ts`,
			),
			content: `import { describe, expect, it } from "vitest";
import { ${modulePascal}Service } from "../src/modules/${moduleName}/application/services/${moduleName}.service.js";
import { ${modulePascal}Repository } from "../src/modules/${moduleName}/infrastructure/repositories/${moduleName}.repository.js";
import { NotFoundError } from "../src/shared/errors/app-error.js";

describe("${modulePascal}Service", () => {
	it("throws NotFoundError when getOne does not find item", () => {
		const service = new ${modulePascal}Service(new ${modulePascal}Repository());

		expect(() => service.getOne("missing-id")).toThrowError(NotFoundError);
	});

	it("creates and fetches an item", () => {
		const service = new ${modulePascal}Service(new ${modulePascal}Repository());
		const created = service.create({ name: "Item A" });

		const found = service.getOne(created.id);

		expect(found.id).toBe(created.id);
	});
});
`,
		},
	];
}

module.exports = {
	buildModuleStyleFiles,
};
