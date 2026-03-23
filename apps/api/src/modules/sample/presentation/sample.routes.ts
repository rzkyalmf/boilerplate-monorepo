import { Elysia, t } from "elysia";
import { SampleService } from "../application/services/sample.service.js";
import { SampleRepository } from "../infrastructure/repositories/sample.repository.js";

const sampleService = new SampleService(new SampleRepository());

export const sampleRoutes = new Elysia({ prefix: "/sample" })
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

		const data = sampleService.getAll({
			search,
			limit: Number.isNaN(limit) ? undefined : limit,
			offset: Number.isNaN(offset) ? undefined : offset,
		});
		set.status = 200;
		return {
			status: "success",
			message: "Template module sample siap dipakai",
			data,
		};
	})
	.get("/:id", ({ params, set }) => {
		const data = sampleService.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengambil detail data sample",
			data,
		};
	})
	.post(
		"/",
		({ body, set }) => {
			const item = sampleService.create({
				name: body.name,
			});
			set.status = 201;
			return {
				status: "success",
				message: "Berhasil menambah data sample",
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

			const data = sampleService.update(params.id, {
				name: body.name,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil mengubah data sample",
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
		sampleService.delete(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil menghapus data sample",
		};
	})
	.post(
		"/mail/test",
		async ({ body, set }) => {
			await sampleService.sendDemoEmail(body.to);
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil mengirim email test dari module sample",
			};
		},
		{
			body: t.Object({
				to: t.String({ format: "email" }),
			}),
		},
	)
	.get(
		"/storage/signed-url",
		async ({ query, set }) => {
			const signedUrl = await sampleService.getDemoSignedUrl(
				query.key,
				query.folder,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil membuat signed URL sample",
				data: {
					url: signedUrl,
				},
			};
		},
		{
			query: t.Object({
				key: t.String({ minLength: 1 }),
				folder: t.Optional(t.String({ minLength: 1 })),
			}),
		},
	)
	.post(
		"/storage/upload",
		async ({ body, set }) => {
			const result = await sampleService.uploadDemoFile({
				key: body.key,
				content: body.content,
				folder: body.folder,
				contentType: body.contentType,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil upload file sample",
				data: {
					objectKey: result.objectKey,
				},
			};
		},
		{
			body: t.Object({
				key: t.String({ minLength: 1 }),
				content: t.String({ minLength: 1 }),
				folder: t.Optional(t.String({ minLength: 1 })),
				contentType: t.Optional(t.String({ minLength: 1 })),
			}),
		},
	)
	.delete(
		"/storage/file",
		async ({ query, set }) => {
			const result = await sampleService.deleteDemoFile({
				key: query.key,
				folder: query.folder,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Berhasil menghapus file sample",
				data: {
					objectKey: result.objectKey,
				},
			};
		},
		{
			query: t.Object({
				key: t.String({ minLength: 1 }),
				folder: t.Optional(t.String({ minLength: 1 })),
			}),
		},
	);
