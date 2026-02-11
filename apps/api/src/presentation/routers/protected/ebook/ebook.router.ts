import { Elysia, t } from "elysia";
import { ebookServices } from "../../../../application/instance.js";
import {
	AutorizationError,
	ValidationError,
} from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const ebookRouter = new Elysia({
	prefix: "/ebook",
})
	.use(authMiddleware)

	.get("/", async ({ set }) => {
		const ebooks = await ebookServices.getAll();

		set.status = 200;
		return {
			status: "success",
			message: "Success get all ebooks",
			data: ebooks,
		};
	})

	.get("/me", async ({ set, userId }) => {
		const ebooks = await ebookServices.getAllWithPurchaseStatus(userId);

		set.status = 200;
		return {
			status: "success",
			message: "Success get ebooks for current user",
			data: ebooks,
		};
	})

	.get(
		"/signed-url/:slugOrId",
		async ({ params, set, Role, userId }) => {
			const { url } = await ebookServices.getPrivateFileSignedUrl(
				params.slugOrId,
				Role,
				userId,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Success generate signed url",
				data: { url },
			};
		},
		{
			params: t.Object({ slugOrId: t.String({ minLength: 1 }) }),
		},
	)

	.get("/:slugOrId", async ({ params, set, userId }) => {
		const ebook = await ebookServices.getOne(params.slugOrId, userId);

		set.status = 200;
		return {
			status: "success",
			message: "Success get one ebook",
			data: ebook,
		};
	})

	.post(
		"/",
		async ({ body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const price = Number(body.price);
			const pages = Number(body.pages);
			const publishYear = Number(body.publishYear);

			const ebook = await ebookServices.createWithUpload({
				title: body.title,
				description: body.description,
				price,
				author: body.author,
				pages,
				publishYear,
				isActive: false,
				filePdf: body.filePdf,
				samplePdf: body.samplePdf,
				cover: body.cover,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Success create ebook",
				data: ebook,
			};
		},
		{
			body: t.Object({
				title: t.String(),
				description: t.Optional(t.Nullable(t.String())),
				price: t.String(),
				author: t.String(),
				pages: t.String(),
				publishYear: t.String(),
				filePdf: t.File({ format: "application/pdf" }),
				samplePdf: t.Optional(t.File({ format: "application/pdf" })),
				cover: t.Optional(t.File({ format: "image/*" })),
			}),
		},
	)

	.patch(
		"/:id/toggle-active",
		async ({ params, set, Role }) => {
			const result = await ebookServices.toggleIsActive({
				id: params.id,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success toggle ebook active status",
				data: result,
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
		},
	)

	.patch(
		"/:id",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const price = Number(body.price);
			const pages = Number(body.pages);
			const publishYear = Number(body.publishYear);

			const isActive =
				typeof body.isActive === "string"
					? body.isActive === "true"
						? true
						: body.isActive === "false"
							? false
							: undefined
					: body.isActive;
			if (typeof body.isActive === "string" && isActive === undefined) {
				throw new ValidationError("isActive must be boolean");
			}

			const ebook = await ebookServices.updateWithUpload(
				params.id,
				{
					title: body.title,
					description: body.description,
					price,
					author: body.author,
					pages,
					publishYear,
					isActive,
				},
				body.filePdf,
				body.cover,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Success update ebook",
				data: ebook,
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
			body: t.Object({
				title: t.Optional(t.String()),
				description: t.Optional(t.Nullable(t.String())),
				price: t.Optional(t.Nullable(t.Union([t.Number(), t.String()]))),
				author: t.Optional(t.Nullable(t.String())),
				pages: t.Optional(t.Nullable(t.Union([t.Number(), t.String()]))),
				publishYear: t.Optional(t.Nullable(t.Union([t.Number(), t.String()]))),
				isActive: t.Optional(t.Union([t.Boolean(), t.String()])),
				filePdf: t.Optional(t.File({ format: "application/pdf" })),
				cover: t.Optional(t.File({ format: "image/*" })),
			}),
		},
	)

	.delete(
		"/:id",
		async ({ params, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await ebookServices.delete(params.id);

			set.status = 200;
			return {
				status: "success",
				message: "Success delete ebook",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
