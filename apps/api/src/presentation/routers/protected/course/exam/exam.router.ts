import { Elysia } from "elysia";
import { examServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const examRouter = new Elysia({
	prefix: "/exam",
})
	.use(authMiddleware)

	// Routes get one exam (/api/v1/exam/:chapterSlug)
	.get("/:chapterSlug", async ({ params, set }) => {
		const exam = await examServices.getExamByChapterSlug(params.chapterSlug);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one exam",
			data: exam,
		};
	});
