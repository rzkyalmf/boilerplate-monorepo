import { Elysia, t } from "elysia";
import { MizajType } from "../../../../../generated/prisma/client.js";
import { mizajCategoryServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import type { UpdateMizajCategory } from "../../../../infrastructure/entity/types/diagnosis/mizaj-category.type.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const mizajCategoryRouter = new Elysia({
	prefix: "/mizaj-category",
})
	.use(authMiddleware)

	// Route untuk mendapatkan semua kategori mizaj
	.get("/", async ({ set }) => {
		const categories = await mizajCategoryServices.getAllMizajCategories();

		set.status = 200;
		return {
			status: "success",
			message: "Mizaj categories retrieved successfully",
			data: categories,
		};
	})

	// Route untuk mendapatkan kategori mizaj berdasarkan ID
	.get("/:id", async ({ params, set }) => {
		const category = await mizajCategoryServices.getMizajCategoryById(
			params.id,
		);

		set.status = 200;
		return {
			status: "success",
			message: "Mizaj category retrieved successfully",
			data: category,
		};
	})

	// Route untuk mendapatkan kategori mizaj berdasarkan tipe
	.get("/type/:type", async ({ params, set }) => {
		const category = await mizajCategoryServices.getMizajCategoryByType(
			params.type as MizajType,
		);

		set.status = 200;
		return {
			status: "success",
			message: "Mizaj category retrieved successfully",
			data: category,
		};
	})

	// Route untuk mengupdate kategori mizaj (admin only)
	.patch(
		"/:id",
		async ({ params, body, set, Role }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const updateData: UpdateMizajCategory = {};
			if (body.type !== undefined) updateData.type = body.type;
			if (body.details !== undefined) updateData.details = body.details;

			const updatedCategory = await mizajCategoryServices.updateMizajCategory(
				params.id,
				updateData,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Mizaj category updated successfully",
				data: updatedCategory,
			};
		},
		{
			body: t.Object({
				type: t.Optional(t.Enum(MizajType)),
				details: t.Nullable(t.String()),
			}),
		},
	);
