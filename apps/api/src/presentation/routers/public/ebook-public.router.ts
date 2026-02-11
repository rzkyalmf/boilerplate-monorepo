import { Elysia, t } from "elysia";
import { ebookServices } from "../../../application/instance.js";

export const ebookPublicRouter = new Elysia({
	prefix: "/ebook",
})
	.get("/", async ({ set }) => {
		const ebooks = await ebookServices.getAllWithPurchaseStatus();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all ebooks",
			data: ebooks,
		};
	})
	.get(
		"/:slugOrId",
		async ({ params, set }) => {
			const ebook = await ebookServices.getOne(params.slugOrId);
			set.status = 200;
			return {
				status: "success",
				message: "Success get one ebook",
				data: ebook,
			};
		},
		{
			params: t.Object({ slugOrId: t.String({ minLength: 1 }) }),
		},
	);
