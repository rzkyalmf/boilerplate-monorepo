import { Elysia, t } from "elysia";
import {
	type Level,
	TypeClass,
} from "../../../../../../generated/prisma/client.js";
import { premiumClassServices } from "../../../../../application/instance.js";
import { authMiddleware } from "../../../../middleware/autorization.js";

export const premiumClassRouter = new Elysia({
	prefix: "/premium-class",
})
	.use(authMiddleware)

	// Routes get all class (/api/v1/premium-class/)
	.get("/", async ({ set }) => {
		const premiumClass = await premiumClassServices.getAll();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all class",
			data: premiumClass,
		};
	})

	// Routes get all class with active batch (/api/v1/premium-class/with-active-batch)
	.get("/with-active-batch", async ({ set }) => {
		const premiumClass = await premiumClassServices.getAllWithBatchActive();
		set.status = 200;
		return {
			status: "success",
			message: "Success get all premium class",
			data: premiumClass,
		};
	})

	// Routes get one class (/api/v1/premium-class/:id)
	.get("/:idOrSlug", async ({ params, set }) => {
		const premiumClass = await premiumClassServices.getOne(params.idOrSlug);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one premium class",
			data: premiumClass,
		};
	})

	// Routes create class (/api/v1/premium-class/)
	.post(
		"/",
		async ({ body, set }) => {
			const {
				title,
				level,
				price,
				isInstallmentAvailable,
				installmentPerMonth,
				installmentMonths,
			} = body;
			await premiumClassServices.create({
				title,
				level: level as Level,
				price,
				slug: title.toLowerCase().replace(/\s+/g, "-"),
				type: TypeClass.INTENSIF,
				isInstallmentAvailable,
				installmentTotal: installmentPerMonth * installmentMonths,
				installmentPerMonth,
				installmentMonths,
			});
			set.status = 201;
			return {
				status: "success",
				message: "Success create premium class",
			};
		},
		{
			body: t.Object({
				title: t.String(),
				level: t.String({ enum: ["Basic", "Medium", "Advance"] }),
				price: t.Number(),
				isInstallmentAvailable: t.Boolean(),
				installmentPerMonth: t.Number(),
				installmentMonths: t.Number(),
			}),
		},
	)

	// Routes update class (/api/v1/premium-class/:id)
	.patch(
		"/:idOrSlug",
		async ({ params, body, set }) => {
			const {
				title,
				price,
				level,
				typeClass,
				isInstallmentAvailable,
				installmentPerMonth,
				installmentMonths,
			} = body;
			await premiumClassServices.update(params.idOrSlug, {
				title,
				level: (level as Level) ?? null,
				price,
				type: typeClass as TypeClass,
				isInstallmentAvailable,
				installmentTotal: installmentPerMonth * installmentMonths,
				installmentPerMonth,
				installmentMonths,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Success update premium class",
			};
		},
		{
			body: t.Object({
				title: t.String(),
				level: t.Optional(t.String({ enum: ["Basic", "Medium", "Advance"] })),
				price: t.Number(),
				typeClass: t.String({ enum: ["INTENSIF", "PRAKTIKUM", "TAMBAHAN"] }),
				isInstallmentAvailable: t.Boolean(),
				installmentPerMonth: t.Number(),
				installmentMonths: t.Number(),
			}),
		},
	)

	// Routes delete class (/api/v1/premium-class/:id)
	.delete("/:idOrSlug", async ({ params, set }) => {
		await premiumClassServices.delete(params.idOrSlug);
		set.status = 200;

		return {
			status: "success",
			message: "Success delete premium class",
		};
	});
