import { Elysia, t } from "elysia";
import { ContentKey } from "../../../../../generated/prisma/client.js";
import { contentLinkServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const contentLinkRouter = new Elysia({
	prefix: "/content-links",
})
	.use(authMiddleware)

	.get("/", async ({ set, Role }) => {
		if (Role !== "ADMIN") {
			throw new AutorizationError("Admin access required");
		}
		const data = await contentLinkServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Content links retrieved successfully",
			data,
		};
	})

	.get(
		"/:key",
		async ({ params, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}
			const data = await contentLinkServices.getOne(params.key);
			set.status = 200;
			return {
				status: "success",
				message: "Content link retrieved successfully",
				data,
			};
		},
		{
			params: t.Object({
				key: t.Enum(ContentKey),
			}),
		},
	)

	.post(
		"/",
		async ({ body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}
			const created = await contentLinkServices.create({
				key: body.key,
				url: body.url,
			});
			set.status = 201;
			return {
				status: "success",
				message: "Content link created successfully",
				data: created,
			};
		},
		{
			body: t.Object({
				key: t.Enum(ContentKey),
				url: t.String({ minLength: 1 }),
			}),
		},
	)

	.patch(
		"/:key",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}
			const updated = await contentLinkServices.update(params.key, {
				url: body.url,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Content link updated successfully",
				data: updated,
			};
		},
		{
			params: t.Object({
				key: t.Enum(ContentKey),
			}),
			body: t.Object({
				url: t.String({ minLength: 1 }),
			}),
		},
	)

	.delete(
		"/:key",
		async ({ params, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}
			await contentLinkServices.delete(params.key);
			set.status = 200;
			return {
				status: "success",
				message: "Content link deleted successfully",
			};
		},
		{
			params: t.Object({
				key: t.Enum(ContentKey),
			}),
		},
	);
