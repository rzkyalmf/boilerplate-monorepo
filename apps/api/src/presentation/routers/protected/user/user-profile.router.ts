import { Elysia, t } from "elysia";
import { userServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const userProfileRouter = new Elysia({ prefix: "/user" })
	.use(authMiddleware)

	.get(
		"/registered",
		async ({ query, set }) => {
			const user = await userServices.getRegisteredUserByEmail(query.email);

			set.status = 200;
			return {
				status: "success",
				message: "Berhasil mengambil data user",
				data: user,
			};
		},
		{
			query: t.Object({
				email: t.String({
					format: "email",
					error: "Format email tidak valid",
				}),
			}),
		},
	)

	.patch(
		"/profile",
		async ({ body, userId, set }) => {
			if (!userId) {
				set.status = 401;
				return {
					status: "error",
					message: "Unauthorized",
				};
			}

			const hasAnyField =
				body.name !== undefined ||
				body.phoneNumber !== undefined ||
				body.avatarUrl !== undefined;

			if (!hasAnyField) {
				set.status = 400;
				return {
					status: "error",
					message: "Tidak ada field yang diupdate",
				};
			}

			const updated = await userServices.updateProfile(userId, {
				name: body.name,
				phoneNumber: body.phoneNumber ?? null,
				avatarUrl: body.avatarUrl ?? null,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Profil berhasil diperbarui",
				data: updated,
			};
		},
		{
			body: t.Object({
				name: t.String({
					minLength: 3,
					maxLength: 25,
					error: "Nama harus memiliki 3-25 karakter",
				}),
				phoneNumber: t.String({
					minLength: 8,
					maxLength: 16,
					error: "Nomor telepon harus memiliki 8-16 angka",
				}),
				avatarUrl: t.Optional(
					t.String({ format: "uri", error: "Format URL avatar tidak valid" }),
				),
			}),
		},
	);
