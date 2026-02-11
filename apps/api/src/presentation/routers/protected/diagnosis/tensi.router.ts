import { Elysia, t } from "elysia";
import type { GenderCategory } from "../../../../../generated/prisma/client.js";
import { tensiServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const tensiRouter = new Elysia({
	prefix: "/tensi",
})
	.use(authMiddleware)

	// Routes submit tensi measurement (/api/v1/tensi/submit)
	.post(
		"/submit",
		async ({ body, userId, set }) => {
			const result = await tensiServices.submitTensiMeasurement({
				formData: {
					name: body.formData.name,
					age: Number.parseInt(body.formData.age, 10),
					gender: body.formData.gender as GenderCategory,
					userId: userId,
					whatsapp: body.formData.whatsapp,
					complaint: body.formData.complaint,
					mentor: null,
				},
				sistolik: body.sistolik ?? null,
				diastolik: body.diastolik ?? null,
				heartRate: body.heartRate ?? null,
				oxygenSaturation: body.oxygenSaturation ?? null,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Tensi measurement submitted successfully",
				data: {
					slug: result,
				},
			};
		},
		{
			body: t.Object({
				sistolik: t.Optional(t.Number()),
				diastolik: t.Optional(t.Number()),
				heartRate: t.Optional(t.Number()),
				oxygenSaturation: t.Optional(t.Number()),
				method: t.String(),
				formData: t.Object({
					name: t.String(),
					age: t.String(),
					gender: t.String(),
					whatsapp: t.String(),
					complaint: t.String(),
				}),
			}),
		},
	)

	// Routes get all tensi results (/api/v1/tensi/result)
	.get("/result", async ({ set }) => {
		const results = await tensiServices.getAllTensiResults();

		set.status = 200;
		return {
			status: "success",
			message: "Tensi results retrieved successfully",
			data: results,
		};
	})

	// Routes get tensi result by slug (/api/v1/tensi/result/:slug)
	.get("/result/:slug", async ({ params, set }) => {
		const result = await tensiServices.getTensiResultBySlug(params.slug);

		if (!result) {
			set.status = 404;
			return {
				status: "error",
				message: "Tensi result not found",
			};
		}

		set.status = 200;
		return {
			status: "success",
			message: "Tensi result retrieved successfully",
			data: result,
		};
	});
