import { Elysia, t } from "elysia";
import { treatmentFormulaServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const treatmentFormulaRouter = new Elysia({
	prefix: "/treatment-formula",
})
	.use(authMiddleware)

	// List semua formula (termasuk diseases yang terhubung)
	.get("/", async ({ set }) => {
		const formulas = await treatmentFormulaServices.getAllFormulas();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all treatment formulas",
			data: formulas,
		};
	})

	// List formulas berdasarkan formId (otomatis ambil diseases dari form)
	.get(
		"/byform",
		async ({ query, set }) => {
			const formId = query.formid as string;
			const formulas =
				await treatmentFormulaServices.getFormulasByFormId(formId);

			set.status = 200;
			return {
				status: "success",
				message: "Success get treatment formulas by formId",
				data: formulas,
			};
		},
		{
			query: t.Object({
				formid: t.String({ minLength: 1, error: "formid is required" }),
			}),
		},
	)

	// Ambil satu formula by id
	.get("/:id", async ({ params, set }) => {
		const formula = await treatmentFormulaServices.getFormulaById(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one treatment formula",
			data: formula,
		};
	})

	// Buat formula (ADMIN only) dan hubungkan ke diseases jika diberikan
	.post(
		"/",
		async ({ body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const created = await treatmentFormulaServices.createFormula({
				name: body.name.trim(),
				description: body.description ?? null,
				diseaseIds: body.diseaseIds ?? [],
			});

			set.status = 201;
			return {
				status: "success",
				message: "Treatment formula created successfully",
				data: created,
			};
		},
		{
			body: t.Object({
				name: t.String({ minLength: 1, error: "Name is required" }),
				description: t.Nullable(t.String()),
				diseaseIds: t.Optional(t.Array(t.String())),
			}),
		},
	)

	// Update formula (ADMIN only). Jika diseaseIds diisi, akan mengganti relasi.
	.patch(
		"/:id",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const updated = await treatmentFormulaServices.updateFormula(params.id, {
				name: body.name ?? undefined,
				description: body.description ?? null,
				diseaseIds: body.diseaseIds ?? undefined,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Treatment formula updated successfully",
				data: updated,
			};
		},
		{
			body: t.Object({
				name: t.Optional(t.String()),
				description: t.Nullable(t.String()),
				diseaseIds: t.Optional(t.Array(t.String())),
			}),
			params: t.Object({ id: t.String() }),
		},
	)

	// Hapus formula (ADMIN only)
	.delete(
		"/:id",
		async ({ params, Role, set }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await treatmentFormulaServices.deleteFormula(params.id);

			set.status = 200;
			return {
				status: "success",
				message: "Treatment formula deleted successfully",
			};
		},
		{
			params: t.Object({ id: t.String() }),
		},
	);
