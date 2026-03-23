import { describe, expect, it } from "vitest";
import { SampleService } from "../src/modules/sample/application/services/sample.service.js";
import { SampleRepository } from "../src/modules/sample/infrastructure/repositories/sample.repository.js";
import { NotFoundError } from "../src/shared/errors/app-error.js";

describe("SampleService", () => {
	it("throws NotFoundError when getOne does not find item", () => {
		const service = new SampleService(new SampleRepository());

		expect(() => service.getOne("missing-id")).toThrowError(NotFoundError);
	});

	it("creates and fetches an item", () => {
		const service = new SampleService(new SampleRepository());
		const created = service.create({ name: "User A" });

		const found = service.getOne(created.id);

		expect(found.id).toBe(created.id);
		expect(found.name).toBe("User A");
	});

	it("throws NotFoundError when update target is missing", () => {
		const service = new SampleService(new SampleRepository());

		expect(() =>
			service.update("missing-id", {
				name: "Updated",
			}),
		).toThrowError(NotFoundError);
	});

	it("throws NotFoundError when delete target is missing", () => {
		const service = new SampleService(new SampleRepository());

		expect(() => service.delete("missing-id")).toThrowError(NotFoundError);
	});

	it("calls mail service when sendDemoEmail is executed", async () => {
		const repository = new SampleRepository();
		const mail = {
			send: async () => {},
		};
		const storage = {
			uploadFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			deleteFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			getSignedUrl: async () => "https://signed-url.test",
		};

		const service = new SampleService(repository, mail, storage);
		await expect(
			service.sendDemoEmail("user@example.com"),
		).resolves.toBeUndefined();
	});

	it("returns signed url from storage service", async () => {
		const repository = new SampleRepository();
		const mail = {
			send: async () => {},
		};
		const storage = {
			uploadFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			deleteFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			getSignedUrl: async () => "https://signed-url.test",
		};

		const service = new SampleService(repository, mail, storage);
		const url = await service.getDemoSignedUrl("file.pdf", "sample");

		expect(url).toBe("https://signed-url.test");
	});

	it("uploads demo file through storage service", async () => {
		const repository = new SampleRepository();
		const mail = {
			send: async () => {},
		};
		let uploadedObjectKey = "";
		const storage = {
			uploadFile: async ({ key, folder }: { key: string; folder?: string }) => {
				uploadedObjectKey = folder ? `${folder}/${key}` : key;
				return {
					success: true,
					data: null,
					objectKey: uploadedObjectKey,
				};
			},
			deleteFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			getSignedUrl: async () => "https://signed-url.test",
		};

		const service = new SampleService(repository, mail, storage);
		const result = await service.uploadDemoFile({
			key: "hello.txt",
			content: "hello",
			folder: "sample",
		});

		expect(result.objectKey).toBe("sample/hello.txt");
		expect(uploadedObjectKey).toBe("sample/hello.txt");
	});

	it("deletes demo file through storage service", async () => {
		const repository = new SampleRepository();
		const mail = {
			send: async () => {},
		};
		let deletedObjectKey = "";
		const storage = {
			uploadFile: async () => ({
				success: true,
				data: null,
				objectKey: "ok",
			}),
			deleteFile: async ({ key, folder }: { key: string; folder?: string }) => {
				deletedObjectKey = folder ? `${folder}/${key}` : key;
				return {
					success: true,
					data: null,
					objectKey: deletedObjectKey,
				};
			},
			getSignedUrl: async () => "https://signed-url.test",
		};

		const service = new SampleService(repository, mail, storage);
		const result = await service.deleteDemoFile({
			key: "hello.txt",
			folder: "sample",
		});

		expect(result.objectKey).toBe("sample/hello.txt");
		expect(deletedObjectKey).toBe("sample/hello.txt");
	});
});
