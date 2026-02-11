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
	.get("/codes", async ({ userId, set }) => {
		const records = await freeMizajAccessServices.getCodesByUser(userId);

		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengambil daftar kode Free Mizaj",
			data: records.map((r) => ({
				id: r.id,
				code: r.code,
				points: r.points,
				isActive: r.isActive,
				createdAt: r.createdAt,
			})),
		};
	})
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
