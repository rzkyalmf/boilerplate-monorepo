import { Elysia, t } from "elysia";
import { AgeCategory } from "../../../../../generated/prisma/client.js";
import { tensiFormulaServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const tensiFormulaRouter = new Elysia({
	prefix: "/tensi-formula",
})
	.use(authMiddleware)

	// Route untuk mendapatkan semua formula tensi
	.get("/", async ({ set }) => {
		const formulas = await tensiFormulaServices.getAllTensiFormulas();

		set.status = 200;
		return {
			status: "success",
			message: "Tensi formulas retrieved successfully",
			data: formulas,
		};
	})

	// Route untuk mendapatkan formula tensi berdasarkan ID
	.get("/:id", async ({ params, set }) => {
		const formula = await tensiFormulaServices.getTensiFormulaById(params.id);

		if (!formula) {
			set.status = 404;
			return {
				status: "error",
				message: "Tensi formula not found",
			};
		}

		set.status = 200;
		return {
			status: "success",
			message: "Tensi formula retrieved successfully",
			data: formula,
		};
	})

	// Route untuk membuat formula tensi baru (admin only) dengan nilai default
	.post("/", async ({ set, Role }) => {
		if (Role !== "ADMIN") {
			throw new AutorizationError("Admin access required");
		}

		// Menggunakan nilai default untuk formula tensi baru
		const defaultFormulaData = {
			name: "Formula Tensi Default",
			description: "Formula tensi dengan nilai default",
			sistolikMin: 90,
			sistolikMax: 120,
			diastolikMin: 60,
			diastolikMax: 80,
			heartRateMin: 60,
			heartRateMax: 100,
			oxygenSaturationMin: 0,
			oxygenSaturationMax: 0,
			ageCategory: AgeCategory.ADULT,
		};

		const newFormula =
			await tensiFormulaServices.createTensiFormula(defaultFormulaData);

		set.status = 201;
		return {
			status: "success",
			message: "Tensi formula created successfully with default values",
			data: newFormula,
		};
	})

	// Route untuk mengupdate formula tensi (admin only)
	.patch(
		"/:id",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const updatedFormula = await tensiFormulaServices.updateTensiFormula(
				params.id,
				body,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Tensi formula updated successfully",
				data: updatedFormula,
			};
		},
		{
			body: t.Object({
				name: t.Optional(t.String()),
				description: t.Nullable(t.String()),
				sistolikMin: t.Nullable(t.Number()),
				sistolikMax: t.Nullable(t.Number()),
				diastolikMin: t.Nullable(t.Number()),
				diastolikMax: t.Nullable(t.Number()),
				heartRateMin: t.Nullable(t.Number()),
				heartRateMax: t.Nullable(t.Number()),
				oxygenSaturationMin: t.Nullable(t.Number()),
				oxygenSaturationMax: t.Nullable(t.Number()),
				ageCategory: t.Optional(t.Enum(AgeCategory)),
			}),
		},
	)

	// Route untuk menghapus formula tensi (admin only)
	.delete("/:id", async ({ params, set, Role }) => {
		if (Role !== "ADMIN") {
			throw new AutorizationError("Admin access required");
		}

		await tensiFormulaServices.deleteTensiFormula(params.id);

		set.status = 200;
		return {
			status: "success",
			message: "Tensi formula deleted successfully",
		};
	});
