import { Elysia, t } from "elysia";
import { premiumClassAccessServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const premiumClassAccessRouter = new Elysia({
	prefix: "/premium-class-access",
})
	.use(authMiddleware)

	// Routes get all class (/api/v1/premium-class-access/user)
	.get("/user", async ({ set, userId }) => {
		const premiumClassAccess =
			await premiumClassAccessServices.getAllWithUserId(userId);
		set.status = 200;
		return {
			status: "success",
			message: "Success get all premium class access",
			data: premiumClassAccess,
		};
	})

	// Routes get all class (/api/v1/premium-class-access/:id)
	.get("/:id", async ({ set, params }) => {
		const premiumClassAccess = await premiumClassAccessServices.getOne(
			params.id,
		);
		set.status = 200;
		return {
			status: "success",
			message: "Success get all premium class access",
			data: premiumClassAccess,
		};
	})

	// Routes get all class (/api/v1/premium-class-access/)
	.patch(
		"/banned",
		async ({ body, set }) => {
			await premiumClassAccessServices.bannedActive(body.id);
			set.status = 200;
			return {
				status: "success",
				message: "Success update data",
			};
		},
		{
			body: t.Object({
				id: t.String(),
			}),
		},
	)

	// check access (/api/v1/premium-class-access/check-access)
	.get(
		"/check-access",
		async ({ query, userId }) => {
			const { batchPremiumClassId } = query;

			const hasAccess = await premiumClassAccessServices.checkAccess(
				userId,
				batchPremiumClassId,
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
				batchPremiumClassId: t.String(),
			}),
		},
	);
