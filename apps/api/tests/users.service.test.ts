import { describe, expect, it } from "vitest";
import { UsersService } from "../src/modules/users/application/services/users.service.js";
import type { UsersRepository } from "../src/modules/users/infrastructure/repositories/users.repository.js";
import { NotFoundError } from "../src/shared/errors/app-error.js";

const buildUser = (id: string, name: string) => ({
	id,
	name,
	email: `${id}@example.com`,
	createdAt: new Date(),
	updatedAt: new Date(),
});

describe("UsersService", () => {
	it("throws NotFoundError when getOne does not find item", async () => {
		const repository: UsersRepository = {
			findAll: async () => [],
			create: async () => buildUser("created-id", "Item A"),
			findOne: async () => null,
			update: async () => null,
			delete: async () => false,
		};
		const service = new UsersService(repository);

		await expect(service.getOne("missing-id")).rejects.toThrowError(
			NotFoundError,
		);
	});

	it("returns list result from repository", async () => {
		const repository: UsersRepository = {
			findAll: async () => [buildUser("id-1", "Item A")],
			create: async () => buildUser("created-id", "Item A"),
			findOne: async () => buildUser("id-1", "Item A"),
			update: async () => buildUser("id-1", "Item B"),
			delete: async () => true,
		};
		const service = new UsersService(repository);

		const items = await service.getAll();

		expect(items).toHaveLength(1);
		expect(items[0]?.id).toBe("id-1");
	});
});
