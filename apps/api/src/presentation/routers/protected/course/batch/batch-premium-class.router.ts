import { Elysia, t } from "elysia";
import { batchPremiumClassServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const batchPremiumClassRouter = new Elysia({
	prefix: "/batch-premium-class",
})
	.use(authMiddleware)

	// Routes get all batch premium class (/api/v1/batch-premium-class/)
	.get("/", async ({ query, set }) => {
		// Jika ada premiumClassId, (/api/v1/batch-premium-class?premiumClassId=abc123)
		if (query.premiumClassId) {
			const batches = await batchPremiumClassServices.getAllByPremiumClassId(
				query.premiumClassId,
			);
			set.status = 200;

			return {
				status: "success",
				message: "Success get all batches by premiumClassId",
				data: batches,
			};
		}

		const batch = await batchPremiumClassServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all batch premium class",
			data: batch,
		};
	})

	// Routes toggle active (/api/v1/batch-premium-class/toggle-active)
	.patch(
		"/toggle-active",
		async ({ body, set }) => {
			await batchPremiumClassServices.toggleActive(body.id);
			set.status = 200;
			return {
				status: "success",
				message: "Toggled active batch successfully",
			};
		},
		{
			body: t.Object({
				id: t.String(),
			}),
		},
	)

	.delete(
		"/:id",
		async ({ params, set }) => {
			await batchPremiumClassServices.delete(params.id);
			set.status = 200;

			return {
				status: "success",
				message: "Success delete batch",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
