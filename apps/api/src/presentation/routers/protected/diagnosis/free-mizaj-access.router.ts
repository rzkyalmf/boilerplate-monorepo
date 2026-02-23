import { Elysia, t } from "elysia";
import { freeMizajAccessServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const freeMizajAccessProtectedRouter = new Elysia({
	prefix: "/free-diagnosis",
})
	.use(authMiddleware)
	// Buat kode/token Free Mizaj baru dari poin user
	.post(
		"/create-code",
		async ({ userId, body, set }) => {
			const { points } = body as { points: number };

			const record = await freeMizajAccessServices.createCode(userId, points);

			set.status = 201;
			return {
				status: "success",
				message: "Berhasil membuat kode Free Mizaj",
				data: {
					id: record.id,
					code: record.code,
					points: record.points,
					isActive: record.isActive,
					createdAt: record.createdAt,
				},
			};
		},
		{
			body: t.Object({
				points: t.Number({ minimum: 1 }),
			}),
		},
	)
	// Ambil semua kode Free Mizaj milik user yang sedang login
	.get(
		"/codes",
		async ({ userId, query, set }) => {
			const {
				limit: rawLimit,
				page: rawPage,
				offset: rawOffset,
			} = query as {
				limit?: string;
				page?: string;
				offset?: string;
			};

			const limit = rawLimit
				? Math.min(100, Math.max(1, Number.parseInt(rawLimit, 10) || 10))
				: 10;
			let page = rawPage ? Math.max(1, Number.parseInt(rawPage, 10) || 1) : 1;

			if (rawOffset) {
				const offset = Math.max(0, Number.parseInt(rawOffset, 10) || 0);
				page = Math.floor(offset / limit) + 1;
			}

			const { data, total } = await freeMizajAccessServices.getCodesByUser(
				userId,
				page,
				limit,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Berhasil mengambil daftar kode Free Mizaj",
				data: data.map((r) => ({
					id: r.id,
					code: r.code,
					points: r.points,
					isActive: r.isActive,
					createdAt: r.createdAt,
				})),
				meta: {
					total,
					page,
					limit,
					totalPages: Math.ceil(total / limit),
				},
			};
		},
		{
			query: t.Object({
				limit: t.Optional(t.String()),
				page: t.Optional(t.String()),
				offset: t.Optional(t.String()),
			}),
		},
	)
	// Toggle aktif/nonaktif kode Free Mizaj milik user (satu endpoint saja)
	.patch("/code/:code/toggle", async ({ userId, params, set }) => {
		const { code } = params as { code: string };
		const updated = await freeMizajAccessServices.toggleCodeActive(
			userId,
			code,
		);

		set.status = 200;
		return {
			status: "success",
			message: updated.isActive
				? "Kode Free Mizaj diaktifkan"
				: "Kode Free Mizaj dinonaktifkan",
		};
	});
