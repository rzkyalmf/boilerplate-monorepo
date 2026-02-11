import { Elysia, t } from "elysia";
import { NonMedicalIndicationType } from "../../../../../generated/prisma/client.js";
import { indicationCategoryServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import type { UpdateIndicationCategory } from "../../../../infrastructure/entity/types/diagnosis/indication-category.type.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const indicationCategoryRouter = new Elysia({
	prefix: "/indication-category",
})
	.use(authMiddleware)

	// Route untuk mendapatkan semua kategori indikasi
	.get("/", async ({ set }) => {
		const categories =
			await indicationCategoryServices.getAllIndicationCategories();

		set.status = 200;
		return {
			status: "success",
			message: "Indication categories retrieved successfully",
			data: categories,
		};
	})

	// Route untuk mendapatkan kategori indikasi berdasarkan ID
	.get("/:id", async ({ params, set }) => {
		const category = await indicationCategoryServices.getIndicationCategoryById(
			params.id,
		);

		set.status = 200;
		return {
			status: "success",
			message: "Indication category retrieved successfully",
			data: category,
		};
	})

	// Route untuk mendapatkan kategori indikasi berdasarkan tipe
	.get("/type/:type", async ({ params, set }) => {
		const category =
			await indicationCategoryServices.getIndicationCategoryByType(
				params.type as NonMedicalIndicationType,
			);

		set.status = 200;
		return {
			status: "success",
			message: "Indication category retrieved successfully",
			data: category,
		};
	})

	// Route untuk mengupdate kategori indikasi (admin only)
	.patch(
		"/:id",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const updateData: UpdateIndicationCategory = {};
			if (body.type !== undefined) updateData.type = body.type;
			if (body.details !== undefined) updateData.details = body.details;

			const updatedCategory =
				await indicationCategoryServices.updateIndicationCategory(
					params.id,
					updateData,
				);

			set.status = 200;
			return {
				status: "success",
				message: "Indication category updated successfully",
				data: updatedCategory,
			};
		},
		{
			body: t.Object({
				type: t.Optional(t.Enum(NonMedicalIndicationType)),
				details: t.Nullable(t.String()),
			}),
		},
	);
