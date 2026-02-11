import { Elysia, t } from "elysia";
import { examSubmissionServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const examSubmissionRouter = new Elysia({
	prefix: "/exam-submission",
})
	.use(authMiddleware)

	// Submit exam answers (POST /api/v1/exam-submission)
	.post(
		"/",
		async ({ body, userId, set }) => {
			if (!userId) {
				set.status = 401;
				return {
					status: "error",
					message: "Unauthorized",
				};
			}

			const result = await examSubmissionServices.submitExam({
				userId,
				examId: body.examId,
				answers: body.answers,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Exam submitted successfully",
				data: result,
			};
		},
		{
			body: t.Object({
				examId: t.String(),
				answers: t.Array(
					t.Object({
						questionId: t.String(),
						choiceId: t.String(),
					}),
				),
			}),
		},
	)

	// Get user's submission for specific exam (GET /api/v1/exam-submission/:examId)
	.get("/:examId", async ({ params, userId, set }) => {
		if (!userId) {
			set.status = 401;
			return {
				status: "error",
				message: "Unauthorized",
			};
		}

		const submission = await examSubmissionServices.getSubmissionByUserAndExam(
			userId,
			params.examId,
		);

		if (!submission) {
			set.status = 404;
			return {
				status: "error",
				message: "Submission not found",
			};
		}

		set.status = 200;
		return {
			status: "success",
			message: "Submission retrieved successfully",
			data: submission,
		};
	})

	// Get all submissions for a user (GET /api/v1/exam-submission/user/:userId) - Admin only
	.get("/user/:userId", async ({ params, userId: currentUserId, set }) => {
		if (!currentUserId) {
			set.status = 401;
			return {
				status: "error",
				message: "Unauthorized",
			};
		}

		// For now, users can only access their own submissions
		// TODO: Add admin role check when role-based access is implemented
		if (currentUserId !== params.userId) {
			set.status = 403;
			return {
				status: "error",
				message: "Forbidden: You can only access your own submissions",
			};
		}

		const submissions = await examSubmissionServices.getAllSubmissionsByUserId(
			params.userId,
		);

		set.status = 200;
		return {
			status: "success",
			message: "Submissions retrieved successfully",
			data: submissions,
		};
	});
