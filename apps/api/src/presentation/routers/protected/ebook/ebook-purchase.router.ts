import { Elysia, t } from "elysia";
import { EbookPurchaseStatus } from "../../../../../generated/prisma/client.js";
import { ebookPurchaseServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const ebookPurchaseRouter = new Elysia({
	prefix: "/ebook-purchase",
})
	.use(authMiddleware)

	.get(
		"/",
		async ({ query, Role, set }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const purchases = await ebookPurchaseServices.getAllPurchases({
				role: Role,
				userId: query.userId,
				ebookId: query.ebookId,
				status: query.status,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success get ebook purchases",
				data: purchases,
			};
		},
		{
			query: t.Object({
				status: t.Optional(t.String()),
				userId: t.Optional(t.String()),
				ebookId: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/:id",
		async ({ params, Role, set }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const purchase = await ebookPurchaseServices.getOnePurchase({
				id: params.id,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success get ebook purchase",
				data: purchase,
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
		},
	)

	.post(
		"/:slugOrId",
		async ({ params, body, set, userId }) => {
			await ebookPurchaseServices.createPurchase({
				slugOrId: params.slugOrId,
				userId,
				paymentProof: body.paymentProof,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Success create ebook purchase",
			};
		},
		{
			params: t.Object({ slugOrId: t.String({ minLength: 1 }) }),
			body: t.Object({
				paymentProof: t.File({
					format: "image/*",
					maxSize: 2 * 1024 * 1024,
					error: "paymentProof must be image and max 2MB",
				}),
			}),
		},
	)

	.patch(
		"/:id/status",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await ebookPurchaseServices.updatePurchaseStatus({
				id: params.id,
				status: body.status,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Ebook purchase status updated successfully",
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
			body: t.Object({
				status: t.Enum(EbookPurchaseStatus),
			}),
		},
	)

	.delete(
		"/:id",
		async ({ params, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await ebookPurchaseServices.deletePurchase({
				id: params.id,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Ebook purchase deleted successfully",
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
		},
	);
