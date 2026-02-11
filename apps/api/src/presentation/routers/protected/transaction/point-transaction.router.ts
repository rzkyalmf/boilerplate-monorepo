import { Elysia, t } from "elysia";
import {
	freeMizajAccessServices,
	pointTransactionServices,
} from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const pointTransactionRouter = new Elysia({
	prefix: "/point-transactions",
})
	.use(authMiddleware)

	// Get all point transactions for the authenticated user (/api/v1/point-transactions/me)
	.get("/me", async ({ userId, set }) => {
		const data = await pointTransactionServices.getAllByUserId(userId);
		set.status = 200;
		return {
			status: "success",
			message: "Success get point transactions for current user",
			data,
		};
	})

	// Get all point transactions by explicit userId (/api/v1/point-transactions/user/:userId)
	.get(
		"/user/:userId",
		async ({ params, userId: requesterId, Role, set }) => {
			// Only allow ADMIN or the owner themselves
			if (Role !== "ADMIN" && requesterId !== params.userId) {
				set.status = 403;
				return {
					status: "error",
					message: "Kamu tidak punya akses melihat transaksi poin user ini",
				};
			}

			const transactions = await pointTransactionServices.getAllByUserId(
				params.userId,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Success get point transactions by userId",
				data: transactions,
			};
		},
		{
			params: t.Object({ userId: t.String() }),
		},
	)

	// Get all point transactions by Free Mizaj code (only owner or ADMIN)
	.get(
		"/code/:code",
		async ({ params, set }) => {
			const { code } = params as { code: string };

			await freeMizajAccessServices.verifyCode(code);

			const transactions = await pointTransactionServices.getAllByCode(code);
			set.status = 200;
			return {
				status: "success",
				message: "Success get point transactions by code",
				data: transactions,
			};
		},
		{
			params: t.Object({ code: t.String() }),
		},
	)

	// Grant points to mentor (ADMIN only)
	.post(
		"/send-points",
		async ({ body, Role, set }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Kamu tidak punya akses untuk memberikan poin",
				};
			}

			const { email, amountPoints } = body as {
				email: string;
				amountPoints: number;
			};

			const send = await pointTransactionServices.sendPointsToMentor(
				email,
				amountPoints,
			);

			set.status = 201;
			return {
				status: "success",
				message: "Berhasil memberikan poin kepada mentor",
				data: send,
			};
		},
		{
			body: t.Object({
				email: t.String(),
				amountPoints: t.Number(),
			}),
		},
	)

	.post(
		"/topup",
		async ({ body, userId, set }) => {
			const { amountPoints, note } = body as {
				amountPoints: number;
				note?: string;
			};

			const topup = await pointTransactionServices.createTopUp(userId, {
				amountPoints,
				note: note ?? null,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Success create point topup (UNPAID)",
				data: topup,
			};
		},
		{
			body: t.Object({
				amountPoints: t.Number(),
				note: t.Optional(t.String()),
			}),
		},
	);
