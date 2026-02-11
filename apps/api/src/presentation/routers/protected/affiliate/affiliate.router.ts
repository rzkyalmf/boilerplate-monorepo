import { Elysia, t } from "elysia";
import { AffiliateStatus } from "../../../../../generated/prisma/client.js";
import { affiliateServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const affiliateRouter = new Elysia({
	prefix: "/affiliate",
})
	.use(authMiddleware)

	.get("/dashboard", async ({ set, userId }) => {
		const data = await affiliateServices.getDashboard(userId);

		set.status = 200;
		return {
			status: "success",
			message: "Success get affiliate dashboard",
			data: data,
		};
	})

	.get("/requests", async ({ set }) => {
		const data = await affiliateServices.getAllRequest();

		set.status = 200;
		return {
			status: "success",
			message: "Success get all affiliate request",
			data: data,
		};
	})

	// Request affiliate (POST /api/v1/affiliate/request)
	.post("/request", async ({ set, userId }) => {
		const data = await affiliateServices.requestAffiliate(userId);

		set.status = 200;
		return {
			status: "success",
			message: "Affiliate request sent successfully",
			data: data.affiliateStatus,
		};
	})

	// Update affiliate status (PUT /api/v1/affiliate/status/:userId)
	.patch(
		"/status/:userId",
		async ({ set, params, body }) => {
			const { userId } = params;
			const { status } = body;

			await affiliateServices.updateAffiliateStatus(userId, status);

			set.status = 200;
			return {
				status: "success",
				message: "Affiliate status updated successfully",
			};
		},
		{
			body: t.Object({
				status: t.Enum(AffiliateStatus),
			}),
		},
	);
