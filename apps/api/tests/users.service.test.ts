import { describe, expect, it } from "vitest";
import { UsersService } from "../src/modules/users/application/services/users.service.js";
import { NotFoundError } from "../src/shared/errors/app-error.js";

describe("UsersService", () => {
	it("throws NotFoundError when getOne does not find item", async () => {
		const repository = {
			findAll: async () => [],
			create: async () => ({ id: "created-id", name: "Item A" }),
			findOne: async () => null,
			update: async () => null,
			delete: async () => false,
		};
		const service = new UsersService(repository as any);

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
		const service = new UsersService(repository as any);

		const items = await service.getAll();

		expect(items).toHaveLength(1);
		expect(items[0]?.id).toBe("id-1");
	});
});
