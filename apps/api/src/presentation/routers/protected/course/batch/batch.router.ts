import * as crypto from "node:crypto";
import { Elysia, t } from "elysia";
import { batchServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const batchRouter = new Elysia({
	prefix: "/batch",
})
	.use(authMiddleware)

	// Routes get all batch (/api/v1/batch/)
	.get("/", async ({ set }) => {
		const batch = await batchServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all batch",
			data: batch,
		};
	})

	// Routes get one batch (/api/v1/batch/:id)
	.get("/:id", async ({ params, set }) => {
		const batch = await batchServices.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one batch",
			data: batch,
		};
	})

	// Routes create batch (/api/v1/batch/)
	.post(
		"/",
		async ({ body, set }) => {
			const { premiumClassId } = body;
			const generateCode = crypto.randomInt(900, 999).toString();

			await batchServices.create(premiumClassId, {
				batchName: `Batch ${generateCode}`,
				slug: "-",
				date: "-",
			});

			set.status = 200;
			return {
				status: "success",
				message: "Success create batch",
			};
		},
		{
			body: t.Object({
				premiumClassId: t.String(),
			}),
		},
	)

	// Routes update batch (/api/v1/batch/:id)
	.patch(
		"/:id",
		async ({ params, body, set }) => {
			const { batchName, date } = body;

			await batchServices.update(params.id, {
				batchName,
				slug: batchName,
				date,
			});
			set.status = 200;

			return {
				status: "success",
				message: "Success update batch",
			};
		},
		{
			body: t.Object({
				batchName: t.String(),
				date: t.String(),
			}),
		},
	);
