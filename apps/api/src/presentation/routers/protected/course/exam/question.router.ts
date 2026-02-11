import { Elysia, t } from "elysia";
import { questionServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const questionRouter = new Elysia({
	prefix: "/question",
})
	.use(authMiddleware)

	// Routes get all question (/api/v1/question/)
	.get("/", async ({ query, set }) => {
		// Jika ada examId, (/api/v1/question?examId=abc123)
		if (query.examId) {
			const question = await questionServices.getAllByExamId(query.examId);
			set.status = 200;

			return {
				status: "success",
				message: "Success get question by examId",
				data: question,
			};
		}

		const question = await questionServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all question",
			data: question,
		};
	})

	// Routes get one question (/api/v1/question/:id)
	.get("/:id", async ({ params, set }) => {
		const question = await questionServices.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one question",
			data: question,
		};
	})

	// Routes create question (/api/v1/question/)
	.post(
		"/",
		async ({ body, set }) => {
			const { examId } = body;
			await questionServices.create(examId);

			set.status = 200;
			return {
				status: "success",
				message: "Success create chapter",
			};
		},
		{
			body: t.Object({
				examId: t.String(),
			}),
		},
	)

	// Routes update question (/api/v1/question/:id)
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			const { text, choices } = body;

			await questionServices.update(params.id, {
				text,
				choices,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success update question and choices",
			};
		},
		{
			body: t.Object({
				text: t.Optional(t.String()),
				choices: t.Optional(
					t.Array(
						t.Object({
							id: t.String(),
							text: t.String(),
							isCorrect: t.Boolean(),
						}),
					),
				),
			}),
		},
	)

	// Routes delete question (/api/v1/question/:id)
	.delete(
		"/:id",
		async ({ params }) => {
			await questionServices.delete(params.id);

			return {
				status: "success",
				message: "Success delete question",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
