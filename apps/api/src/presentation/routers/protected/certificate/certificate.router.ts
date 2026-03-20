import { Elysia, t } from "elysia";
import { RequestStatus } from "../../../../../generated/prisma/client.js";
import { certificateServices } from "../../../../application/instance.js";
import { AutorizationError } from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const certificateRouter = new Elysia({
	prefix: "/certificate",
})
	.use(authMiddleware)

	.get(
		"/",
		async ({ Role, query, set }) => {
			if (Role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const certificates = await certificateServices.getAllForAdmin(
				Role,
				query.status,
				query.email,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Success get certificates",
				data: certificates,
			};
		},
		{
			query: t.Object({
				status: t.Optional(t.Enum(RequestStatus)),
				email: t.Optional(t.String()),
			}),
		},
	)

	.get("/me", async ({ userId, set }) => {
		const certificates = await certificateServices.getAllForUser(userId);
		set.status = 200;
		return {
			status: "success",
			message: "Success get my certificates",
			data: certificates,
		};
	})

	.post(
		"/request",
		async ({ body, userId, set }) => {
			await certificateServices.requestCertificate({
				userId,
				courseId: body.courseId,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Certificate request submitted",
			};
		},
		{
			body: t.Object({
				courseId: t.String({ minLength: 1 }),
			}),
		},
	)

	.patch(
		"/:id/status",
		async ({ params, body, Role, set }) => {
			const updated = await certificateServices.updateStatus({
				id: params.id,
				status: body.status,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Certificate status updated",
				data: updated,
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
			body: t.Object({
				status: t.Enum(RequestStatus),
			}),
		},
	)

	.get(
		"/:id/download",
		async ({ params, Role, userId, set }) => {
			const payload = await certificateServices.downloadCertificate({
				id: params.id,
				userId,
				role: Role,
			});

			set.status = 200;
			return {
				status: "success",
				message: "Certificate generated",
				data: payload,
			};
		},
		{
			params: t.Object({
				id: t.String({ minLength: 1 }),
			}),
		},
	);
