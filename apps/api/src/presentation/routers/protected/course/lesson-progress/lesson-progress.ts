import { Elysia, t } from "elysia";
import { lessonProgressServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const lessonProgressRouter = new Elysia({
	prefix: "/lesson-progress",
})
	.use(authMiddleware)

	// Routes get one lesson (/api/v1/lesson-progress/:lessonId)
	.get("/:lessonId", async ({ params, set, userId }) => {
		const lesson = await lessonProgressServices.getOne(userId, params.lessonId);

		set.status = 200;
		return {
			status: "success",
			message: "Success get one lesson",
			data: lesson,
		};
	})

	// Routes create or update lesson (/api/v1/lesson-progress/:lessonId/toggle)
	.post("/:lessonId/toggle", async ({ params, set, userId }) => {
		const progress = await lessonProgressServices.toggleProgress(
			userId,
			params.lessonId,
		);

		set.status = 200;
		return {
			status: "success",
			message: "Toggled lesson progress",
			data: progress,
		};
	})

	.get(
		"/check-progress",
		async ({ query, userId }) => {
			const { chapterId } = query;

			const { hasAccess } = await lessonProgressServices.checkAccess(
				userId,
				chapterId,
			);

			return {
				status: "success",
				message: "Success get data",
				data: {
					hasAccess,
				},
			};
		},
		{
			query: t.Object({
				chapterId: t.String(),
			}),
		},
	);
