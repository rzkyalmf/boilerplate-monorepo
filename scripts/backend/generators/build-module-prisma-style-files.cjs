const path = require("node:path");

function buildModulePrismaStyleFiles({
	rootDir,
	apiRoot,
	moduleName,
	modulePascal,
	moduleCamel,
	routePath,
	prismaModel,
	prismaDelegate,
	prismaImportPath,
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
			content: `import type { ${prismaModel}, Prisma } from "${prismaImportPath}";

export type ${modulePascal}Item = ${prismaModel};
export type Create${modulePascal}Input = Partial<
	Omit<${prismaModel}, "id" | "createdAt" | "updatedAt">
>;
export type Update${modulePascal}Input = Partial<${prismaModel}>;
export type ${modulePascal}ListFilters = {
	search?: string;
	limit?: number;
	offset?: number;
	where?: Prisma.${prismaModel}WhereInput;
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
			content: `import type { Prisma } from "${prismaImportPath}";
import { prisma } from "../../../../utils/prisma.js";
import type {
	Create${modulePascal}Input,
	${modulePascal}ListFilters,
	${modulePascal}Item,
	Update${modulePascal}Input,
} from "../types/${moduleName}.types.js";

export class ${modulePascal}Repository {
	async findAll(
		filters: ${modulePascal}ListFilters = {},
	): Promise<${modulePascal}Item[]> {
		const where: Prisma.${prismaModel}WhereInput = {
			...(filters.where ?? {}),
		};

		if (filters.search) {
			(where as Record<string, unknown>).name = {
				contains: filters.search,
				mode: "insensitive",
			};
		}

		return prisma.${prismaDelegate}.findMany({
			where,
			take: filters.limit,
			skip: filters.offset,
		});
	}

	async create(input: Create${modulePascal}Input): Promise<${modulePascal}Item> {
		return prisma.${prismaDelegate}.create({
			data: input as Prisma.${prismaModel}CreateInput,
		});
	}

	async findOne(id: string): Promise<${modulePascal}Item | null> {
		return prisma.${prismaDelegate}.findUnique({
			where: { id },
		});
	}

	async update(
		id: string,
		input: Update${modulePascal}Input,
	): Promise<${modulePascal}Item | null> {
		try {
			return await prisma.${prismaDelegate}.update({
				where: { id },
				data: input as Prisma.${prismaModel}UpdateInput,
			});
		} catch (error) {
			if (
				error &&
				typeof error === "object" &&
				"code" in error &&
				(error as { code?: string }).code === "P2025"
			) {
				return null;
			}
			throw error;
		}
	}

	async delete(id: string): Promise<boolean> {
		try {
			await prisma.${prismaDelegate}.delete({
				where: { id },
			});
			return true;
		} catch (error) {
			if (
				error &&
				typeof error === "object" &&
				"code" in error &&
				(error as { code?: string }).code === "P2025"
			) {
				return false;
			}
			throw error;
		}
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
		return this.item;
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

	async getAll(filters: ${modulePascal}ListFilters = {}) {
		return (await this.repository.findAll(filters)).map(
			(item) => new ${modulePascal}DTO(item).forList(),
		);
	}

	async create(input: Create${modulePascal}Input) {
		const item = await this.repository.create(input);
		return new ${modulePascal}DTO(item).forList();
	}

	async getOne(id: string) {
		const item = await this.repository.findOne(id);
		if (!item) {
			throw new NotFoundError("${modulePascal} tidak ditemukan");
		}
		return new ${modulePascal}DTO(item).forList();
	}

	async update(id: string, input: Update${modulePascal}Input) {
		const item = await this.repository.update(id, input);
		if (!item) {
			throw new NotFoundError("${modulePascal} tidak ditemukan");
		}
		return new ${modulePascal}DTO(item).forList();
	}

	async delete(id: string) {
		const isDeleted = await this.repository.delete(id);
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
			content: `import { Elysia } from "elysia";
import { ${modulePascal}Service } from "../application/services/${moduleName}.service.js";
import { ${modulePascal}Repository } from "../infrastructure/repositories/${moduleName}.repository.js";
import type {
	Create${modulePascal}Input,
	Update${modulePascal}Input,
} from "../infrastructure/types/${moduleName}.types.js";

const ${moduleCamel}Service = new ${modulePascal}Service(new ${modulePascal}Repository());

export const ${routeExportName} = new Elysia({ prefix: "/${routePath}" })
	.get("/", async ({ query, set }) => {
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

		const data = await ${moduleCamel}Service.getAll({
			search,
			limit: Number.isNaN(limit) ? undefined : limit,
			offset: Number.isNaN(offset) ? undefined : offset,
		});
		set.status = 200;
		return {
			status: "success",
			message: "Template module ${moduleName} (prisma) siap dipakai",
			data,
		};
	})
	.get("/:id", async ({ params, set }) => {
		const data = await ${moduleCamel}Service.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengambil detail data ${moduleName}",
			data,
		};
	})
	.post("/", async ({ body, set }) => {
		if (!body || typeof body !== "object") {
			set.status = 400;
			return {
				status: "error",
				message: "Payload tidak valid",
			};
		}

		const data = await ${moduleCamel}Service.create(body as Create${modulePascal}Input);
		set.status = 201;
		return {
			status: "success",
			message: "Berhasil menambah data ${moduleName}",
			data,
		};
	})
	.patch("/:id", async ({ params, body, set }) => {
		if (!body || typeof body !== "object" || Object.keys(body).length === 0) {
			set.status = 400;
			return {
				status: "error",
				message: "Tidak ada field yang diupdate",
			};
		}

		const data = await ${moduleCamel}Service.update(
			params.id,
			body as Update${modulePascal}Input,
		);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengubah data ${moduleName}",
			data,
		};
	})
	.delete("/:id", async ({ params, set }) => {
		await ${moduleCamel}Service.delete(params.id);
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
import type { ${modulePascal}Repository } from "../src/modules/${moduleName}/infrastructure/repositories/${moduleName}.repository.js";
import { NotFoundError } from "../src/shared/errors/app-error.js";

describe("${modulePascal}Service", () => {
	it("throws NotFoundError when getOne does not find item", async () => {
		const repository = {
			findAll: async () => [],
			create: async () => ({ id: "created-id", name: "Item A" }),
			findOne: async () => null,
			update: async () => null,
			delete: async () => false,
		};
		const service = new ${modulePascal}Service(
			repository as unknown as ${modulePascal}Repository,
		);

		await expect(service.getOne("missing-id")).rejects.toThrowError(
			NotFoundError,
		);
	});

	it("returns list result from repository", async () => {
		const repository = {
			findAll: async () => [{ id: "id-1", name: "Item A" }],
			create: async () => ({ id: "created-id", name: "Item A" }),
			findOne: async () => ({ id: "id-1", name: "Item A" }),
			update: async () => ({ id: "id-1", name: "Item B" }),
			delete: async () => true,
		};
		const service = new ${modulePascal}Service(
			repository as unknown as ${modulePascal}Repository,
		);

		const items = await service.getAll();

		expect(items).toHaveLength(1);
		expect(items[0]?.id).toBe("id-1");
	});
});
`,
		},
	];
}

module.exports = {
	buildModulePrismaStyleFiles,
};
