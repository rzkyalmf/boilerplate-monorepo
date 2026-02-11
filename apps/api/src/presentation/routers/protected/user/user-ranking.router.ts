import { Elysia } from "elysia";
import { userRankingServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const userRankingRouter = new Elysia({
	prefix: "/user-ranking",
})
	.use(authMiddleware)

	// Get user rankings (GET /api/v1/user-ranking?classId=xxx)
	.get("/", async ({ query, set }) => {
		const { classId } = query;

		if (!classId || typeof classId !== "string") {
			set.status = 400;
			return {
				status: "error",
				message: "classId query parameter is required",
			};
		}

		const rankings = await userRankingServices.getUserRankings(classId);

		set.status = 200;
		return {
			status: "success",
			message: "User rankings retrieved successfully",
			data: rankings,
		};
	})

	// Get specific user rank (GET /api/v1/user-ranking/user/:userId?classId=xxx)
	.get(
		"/user/:userId",
		async ({ params, query, userId: currentUserId, set }) => {
			if (!currentUserId) {
				set.status = 401;
				return {
					status: "error",
					message: "Unauthorized",
				};
			}

			// Users can only access their own rank unless they are admin
			// TODO: Add admin role check when role-based access is implemented
			if (currentUserId !== params.userId) {
				set.status = 403;
				return {
					status: "error",
					message: "Forbidden: You can only access your own ranking",
				};
			}

			const { classId } = query;

			if (!classId || typeof classId !== "string") {
				set.status = 400;
				return {
					status: "error",
					message: "classId query parameter is required",
				};
			}

			const userRank = await userRankingServices.getUserRank(
				params.userId,
				classId,
			);

			if (!userRank) {
				set.status = 404;
				return {
					status: "error",
					message: "User ranking not found",
				};
			}

			set.status = 200;
			return {
				status: "success",
				message: "User ranking retrieved successfully",
				data: userRank,
			};
		},
	)

	// Get current user's rank (GET /api/v1/user-ranking/me?classId=xxx)
	.get("/me", async ({ query, userId, set }) => {
		if (!userId) {
			set.status = 401;
			return {
				status: "error",
				message: "Unauthorized",
			};
		}

		const { classId } = query;

		if (!classId || typeof classId !== "string") {
			set.status = 400;
			return {
				status: "error",
				message: "classId query parameter is required",
			};
		}

		const userRank = await userRankingServices.getUserRank(userId, classId);

		if (!userRank) {
			set.status = 404;
			return {
				status: "error",
				message: "User ranking not found",
			};
		}

		set.status = 200;
		return {
			status: "success",
			message: "Your ranking retrieved successfully",
			data: userRank,
		};
	});
