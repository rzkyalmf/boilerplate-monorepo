import { Elysia, t } from "elysia";
import {
	QnaAnswerDTO,
	QnaThreadDTO,
} from "../../../../../application/dtos/course/qna-dto.js";
import { qnaServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const qnaRouter = new Elysia({ prefix: "/qna" })
	.use(authMiddleware)

	// Get all QnA threads by premium class id (GET /api/v1/qna/threads/:premiumClassId)
	.get(
		"/threads/:premiumClassId",
		async ({ params, set }) => {
			const data = await qnaServices.getAllByPremiumClassId(
				params.premiumClassId,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Success get all QnA threads by premium class",
				data,
			};
		},
		{
			params: t.Object({
				premiumClassId: t.String({
					minLength: 1,
					error: "premiumClassId is required",
				}),
			}),
		},
	)

	// Update QnA thread (PATCH /api/v1/qna/thread/:id)
	.patch(
		"/thread/:id",
		async ({ params, set, body, userId }) => {
			const { content } = body;
			const attachments = body.attachments;

			const updated = await qnaServices.updateThread({
				id: params.id,
				userId,
				content,
				attachments,
			});

			set.status = 200;
			return {
				status: "success",
				message: "QnA thread updated",
				data: new QnaThreadDTO(updated).forDetail(),
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1, error: "id is required" }),
			}),
			body: t.Object({
				content: t.Optional(
					t.String({ minLength: 1, error: "content must be non-empty" }),
				),
				attachments: t.Optional(
					t.Union([
						t.File({
							format: "image/* | application/pdf",
							maxSize: 2 * 1024 * 1024,
							error: "Attachment must be image/pdf and max 2MB",
						}),
						t.Array(
							t.File({
								format: "image/* | application/pdf",
								maxSize: 2 * 1024 * 1024,
								error: "Each file must be image/pdf and max 2MB",
							}),
							{ maxItems: 3, error: "Maximum 3 files allowed" },
						),
					]),
				),
			}),
		},
	)

	// Update QnA answer (admin only) (PATCH /api/v1/qna/answer/:id)
	.patch(
		"/answer/:id",
		async ({ params, set, body, Role }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return { status: "error", message: "Only admin can update answers" };
			}

			const { content } = body;
			const attachments = body.attachments;

			const updated = await qnaServices.updateAnswer({
				id: params.id,
				userRole: Role,
				content,
				attachments,
			});

			set.status = 200;
			return {
				status: "success",
				message: "QnA answer updated",
				data: new QnaAnswerDTO(updated).forDetail(),
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1, error: "id is required" }),
			}),
			body: t.Object({
				content: t.Optional(
					t.String({ minLength: 1, error: "content must be non-empty" }),
				),
				attachments: t.Optional(
					t.Union([
						t.File({
							format: "image/* | application/pdf",
							maxSize: 2 * 1024 * 1024,
							error: "Attachment must be image/pdf and max 2MB",
						}),
						t.Array(
							t.File({
								format: "image/* | application/pdf",
								maxSize: 2 * 1024 * 1024,
								error: "Each file must be image/pdf and max 2MB",
							}),
							{ maxItems: 3, error: "Maximum 3 files allowed" },
						),
					]),
				),
			}),
		},
	)
	// Create QnA thread (POST /api/v1/qna/thread)
	.post(
		"/thread",
		async ({ set, body, userId }) => {
			const { premiumClassId, content } = body;

			const attachments = body.attachments;

			console.log("attachments:", attachments);
			console.log("content:", content);

			const thread = await qnaServices.createThread({
				askerId: userId,
				premiumClassId,
				content,
				attachments,
			});

			set.status = 201;
			return {
				status: "success",
				message: "QnA thread created",
				data: new QnaThreadDTO(thread).forDetail(),
			};
		},
		{
			body: t.Object({
				premiumClassId: t.String({
					minLength: 1,
					error: "premiumClassId is required",
				}),
				content: t.String({
					minLength: 1,
					error: "content is required",
				}),
				attachments: t.Optional(
					t.Union([
						t.File({
							format: "image/* | application/pdf",
							maxSize: 2 * 1024 * 1024,
							error: "Attachment must be image/pdf and max 2MB",
						}),
						t.Array(
							t.File({
								format: "image/* | application/pdf",
								maxSize: 2 * 1024 * 1024,
								error: "Each file must be image/pdf and max 2MB",
							}),
							{ maxItems: 3, error: "Maximum 3 files allowed" },
						),
					]),
				),
			}),
		},
	)

	// Create QnA answer (admin only) (POST /api/v1/qna/answer)
	.post(
		"/answer",
		async ({ set, body, userId, Role }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return { status: "error", message: "Only admin can answer" };
			}

			const { threadId, content } = body;
			const attachments = body.attachments;

			const answer = await qnaServices.createAnswer({
				responderId: userId,
				threadId,
				content,
				attachments,
			});

			set.status = 201;
			return {
				status: "success",
				message: "QnA answer created",
				data: new QnaAnswerDTO(answer).forDetail(),
			};
		},
		{
			body: t.Object({
				threadId: t.String({ minLength: 1, error: "threadId is required" }),
				content: t.String({ minLength: 1, error: "content is required" }),
				attachments: t.Optional(
					t.Union([
						t.File({
							format: "image/* | application/pdf",
							maxSize: 2 * 1024 * 1024,
							error: "Attachment must be image/pdf and max 2MB",
						}),
						t.Array(
							t.File({
								format: "image/* | application/pdf",
								maxSize: 2 * 1024 * 1024,
								error: "Each file must be image/pdf and max 2MB",
							}),
							{ maxItems: 3, error: "Maximum 3 files allowed" },
						),
					]),
				),
			}),
		},
	);
