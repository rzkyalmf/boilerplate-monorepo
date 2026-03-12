import { Elysia, t } from "elysia";
import { ContentKey } from "../../../../generated/prisma/client.js";
import { contentLinkServices } from "../../../application/instance.js";

export const contentPublicRouter = new Elysia({
	prefix: "/content",
})
	.get("/", async ({ set }) => {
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
		async ({ params, set }) => {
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
	);
