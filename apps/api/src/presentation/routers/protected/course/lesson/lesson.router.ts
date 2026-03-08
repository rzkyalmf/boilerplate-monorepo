import { Elysia, t } from "elysia";
import { generateRandomAlphaNumeric } from "../../../../../application/helpers/crypto/crypto.helpers.js";
import { lessonServices } from "../../../../../application/instance.js";
import { generateSlug } from "../../../../../application/utils/generate-slug.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const lessonRouter = new Elysia({
	prefix: "/lesson",
})
	.use(authMiddleware)

	// Routes get all lesson (/api/v1/lesson/)
	.get("/", async ({ query, set }) => {
		// Jika ada chapterId, (/api/v1/lesson?chapterId=abc123)
		if (query.chapterId) {
			const lesson = await lessonServices.getAllByChapterId(query.chapterId);
			set.status = 200;

			return {
				status: "success",
				message: "Success get lesson by chapterId",
				data: lesson,
			};
		}

		const lesson = await lessonServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all chapter",
			data: lesson,
		};
	})

	// get by slug
	.get("/slug/:slug", async ({ params, set }) => {
		const lesson = await lessonServices.getOne(params.slug);
		set.status = 200;

		return {
			status: "success",
			message: "Success get lesson by slug",
			data: lesson,
		};
	})

	// get by id
	.get("/id/:id", async ({ params, set }) => {
		const lesson = await lessonServices.getOne(params.id);
		set.status = 200;

		return {
			status: "success",
			message: "Success get lesson by id",
			data: lesson,
		};
	})

	// Routes create lesson (/api/v1/lesson/)
	.post(
		"/",
		async ({ body, set }) => {
			const { chapterId } = body;

			await lessonServices.create(chapterId);

			set.status = 200;
			return {
				status: "success",
				message: "Success create lesson",
			};
		},
		{
			body: t.Object({
				chapterId: t.String(),
			}),
		},
	)

	// Routes update lesson (/api/v1/lesson/:id)
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			const index = Number(body.index);
			const time = Number(body.time);

			const { title, videoUrl, filePdf } = body;
			await lessonServices.updateWithPdfUpload(
				params.id,
				{
					index,
					title,
					slug: `${generateRandomAlphaNumeric(4)}-${generateSlug(title)}`,
					videoUrl,
					time,
				},
				filePdf,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Success update lesson",
			};
		},
		{
			body: t.Object({
				index: t.String(),
				title: t.String(),
				videoUrl: t.String(),
				filePdf: t.Optional(t.File({ format: "application/pdf" })),
				time: t.String(),
			}),
		},
	)

	// Routes delete lesson (/api/v1/lesson/:id)
	.delete(
		"/:id",
		async ({ params }) => {
			await lessonServices.delete(params.id);

			return {
				status: "success",
				message: "Success delete lesson",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
