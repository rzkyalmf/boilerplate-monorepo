import { Elysia, t } from "elysia";
import { diseaseServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const diseaseRouter = new Elysia({
	prefix: "/disease",
})
	.use(authMiddleware)

	// Get all diseases
	.get("/", async ({ set }) => {
		const diseases = await diseaseServices.getAllDiseases();

		set.status = 200;

		return {
			status: "success",
			message: "Success get all diseases",
			data: diseases,
		};
	})

	// Get one disease by id
	.get("/:id", async ({ params, set }) => {
		const disease = await diseaseServices.getDiseaseById(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one disease",
			data: disease,
		};
	})

	.post(
		"/",
		async ({ body, set }) => {
			const name = body.name?.trim();
			const created = await diseaseServices.createDisease({ name });

			set.status = 201;
			return {
				status: "success",
				message: "Disease created successfully",
				data: created,
			};
		},
		{
			body: t.Object({
				name: t.String({
					minLength: 1,
					error: "Name must be non-empty if provided",
				}),
			}),
		},
	)

	// Update disease
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			const updated = await diseaseServices.updateDisease(params.id, {
				name: body.name ?? null,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Disease updated successfully",
				data: updated,
			};
		},
		{
			body: t.Object({
				name: t.Optional(t.String()),
			}),
		},
	)

	// Delete disease
	.delete(
		"/:id",
		async ({ params }) => {
			await diseaseServices.deleteDisease(params.id);
			return {
				status: "success",
				message: "Disease deleted successfully",
			};
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	);
