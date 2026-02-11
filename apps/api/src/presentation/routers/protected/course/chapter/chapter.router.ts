import { Elysia, t } from "elysia";
import { generateRandomAlphaNumeric } from "../../../../../application/helpers/crypto/crypto.helpers.js";
import { chapterServices } from "../../../../../application/instance.js";
import { generateSlug } from "../../../../../application/utils/generate-slug.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const chapterRouter = new Elysia({
	prefix: "/chapter",
})
	.use(authMiddleware)

	// Routes get all chapter (/api/v1/chapter/)
	.get("/", async ({ query, set }) => {
		// Jika ada premiumClassId, (/api/v1/chapter?premiumClassId=abc123)
		if (query.premiumClassId) {
			const chapter = await chapterServices.getAllByClassId(
				query.premiumClassId,
			);
			set.status = 200;

			return {
				status: "success",
				message: "Success get chapters by premiumClassId",
				data: chapter,
			};
		}

		const chapter = await chapterServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all chapter",
			data: chapter,
		};
	})

	// Routes get all chapter (/api/v1/chapter/)
	.get("/class/:slug", async ({ params, set, userId }) => {
		const chapter = await chapterServices.getAllBySlug(params.slug, userId);
		set.status = 200;
		return {
			status: "success",
			message: "Success get chapters by slug",
			data: chapter,
		};
	})

	// Routes get one chapter (/api/v1/chapter/:id)
	.get("/:id", async ({ params, set }) => {
		const chapter = await chapterServices.getOne(params.id);

		set.status = 200;
		return {
			status: "success",
			message: "Success get one chapter",
			data: chapter,
		};
	})

	// Routes create chapter (/api/v1/chapter/)
	.post(
		"/",
		async ({ body, set }) => {
			const { premiumClassId } = body;

			await chapterServices.create(premiumClassId);

			set.status = 200;
			return {
				status: "success",
				message: "Success create chapter",
			};
		},
		{
			body: t.Object({
				premiumClassId: t.String(),
			}),
		},
	)

	// Routes update chapter (/api/v1/chapter/:id)
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			const { title, index } = body;

			await chapterServices.update(params.id, {
				title,
				index,
				slug: `${generateRandomAlphaNumeric(4)}-${generateSlug(title)}`,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success update chapter",
			};
		},
		{
			body: t.Object({
				title: t.String(),
				index: t.Number(),
			}),
		},
	)

	// Routes delete chapter (/api/v1/chapter/:id)
	.delete(
		"/:id",
		async ({ params }) => {
			await chapterServices.delete(params.id);

			return {
				status: "success",
				message: "Success delete chapter",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
