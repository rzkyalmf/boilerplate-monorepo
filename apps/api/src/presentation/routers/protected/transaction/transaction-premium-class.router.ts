import { Elysia, t } from "elysia";
import { transactionPremiumClassServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const transactionPremiumClassRouter = new Elysia({
	prefix: "/transactions-premium-class",
})
	.use(authMiddleware)

	.get("/", async ({ query, userId, Role, set }) => {
		const { batchPremiumClassId } = query;

		// Hanya ADMIN yang boleh melihat transaksi berdasarkan batch
		if (batchPremiumClassId && Role !== "ADMIN") {
			set.status = 403;
			return {
				status: "error",
				message: "Kamu tidak punya akses melihat data ini",
			};
		}

		// Jika ada batchPremiumClassId: ambil SEMUA transaksi pada batch tsb (tanpa filter user)
		// Jika tidak ada: ambil transaksi milik user saat ini
		const filters = batchPremiumClassId ? { batchPremiumClassId } : { userId };

		const transactions = await transactionPremiumClassServices.getAll(filters);

		set.status = 200;
		return {
			status: "success",
			message: "Success get transactions",
			data: transactions,
		};
	})

	// Routes get banned transactions by premiumClassId (ADMIN only)
	.get(
		"/banned/:premiumClassId",
		async ({ params, Role, set }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Kamu tidak punya akses melihat data ini",
				};
			}

			const data =
				await transactionPremiumClassServices.getAllBannedByPremiumClassId(
					params.premiumClassId,
				);

			set.status = 200;
			return {
				status: "success",
				message: "Success get banned transactions by premiumClassId",
				data,
			};
		},
		{
			params: t.Object({
				premiumClassId: t.String(),
			}),
		},
	)

	// Admin get transaction by email for a class
	.get(
		"/admin-by-email",
		async ({ query, Role, set }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Kamu tidak punya akses melihat data ini",
				};
			}

			const { email, premiumClassId } = query;
			const data =
				await transactionPremiumClassServices.getByEmailAndPremiumClassId(
					email,
					premiumClassId,
				);

			set.status = 200;
			return {
				status: "success",
				message: "Success get transaction by email",
				data,
			};
		},
		{
			query: t.Object({
				email: t.String({ format: "email" }),
				premiumClassId: t.String(),
			}),
		},
	)

	// Admin update batch for transaction
	.patch(
		"/admin-update-batch",
		async ({ body, Role, set }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Kamu tidak punya akses memperbarui data ini",
				};
			}

			const { transactionId, targetBatchPremiumClassId } = body;
			await transactionPremiumClassServices.adminUpdateBatch(
				transactionId,
				targetBatchPremiumClassId,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Batch peserta berhasil diperbarui",
			};
		},
		{
			body: t.Object({
				transactionId: t.String(),
				targetBatchPremiumClassId: t.String(),
			}),
		},
	)

	// Routes get one transaction (/api/v1/transactions-premium-class/:id)
	.get("/:id", async ({ params, set }) => {
		const transactions = await transactionPremiumClassServices.getOne(
			params.id,
		);
		set.status = 200;
		return {
			status: "success",
			message: "Success get one transactions",
			data: transactions,
		};
	})

	// Routes create transaction (/api/v1/transactions-premium-class/)
	.post(
		"/",
		async ({ body, userId, set }) => {
			const { amount, batchPremiumClassId, paymentPlan, installmentMonths } =
				body;

			const newTransaction = await transactionPremiumClassServices.create({
				userId,
				amount,
				paymentPlan: paymentPlan as "FULL" | "INSTALLMENT",
				installmentMonths,
				paymentLink: "",
				mayarTransactionId: "",
				batchPremiumClassId,
			});

			set.status = 201;

			return {
				status: "success",
				message: "Success create transaction",
				data: newTransaction,
			};
		},
		{
			body: t.Object({
				amount: t.Number(),
				batchPremiumClassId: t.String(),
				paymentPlan: t.String(),
				installmentMonths: t.Optional(t.Number()),
				paymentLink: t.Optional(t.String()),
				mayarTransactionId: t.Optional(t.String()),
			}),
		},
	)

	// Admin create transaction by email and grant access
	.post(
		"/admin-create-by-email",
		async ({ body, set }) => {
			const { email, batchPremiumClassId, paymentPlan, installmentMonths } =
				body;

			const trx = await transactionPremiumClassServices.adminCreateByEmail(
				email,
				batchPremiumClassId,
				paymentPlan as "FULL" | "INSTALLMENT",
				installmentMonths,
			);

			set.status = 201;
			return {
				status: "success",
				message: "Transaksi berhasil ditambahkan",
				data: trx,
			};
		},
		{
			body: t.Object({
				email: t.String({ format: "email" }),
				batchPremiumClassId: t.String(),
				paymentPlan: t.String({ enum: ["FULL", "INSTALLMENT"] }),
				installmentMonths: t.Optional(t.Number()),
			}),
		},
	);
