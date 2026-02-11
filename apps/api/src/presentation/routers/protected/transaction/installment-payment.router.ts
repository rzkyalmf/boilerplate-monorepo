import { Elysia, t } from "elysia";
import { installmentPaymentServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const transactionInstallmentPaymentRouter = new Elysia({
	prefix: "/installment-payment",
})
	.use(authMiddleware)

	// Routes create transaction (/api/v1/installment-payment/)
	.post(
		"/",
		async ({ body, set }) => {
			const { amount, transactionPremiumClassId } = body;

			const newInstallment = await installmentPaymentServices.create({
				amount,
				transactionPremiumClassId,
				paymentLink: "",
				mayarTransactionId: "",
			});

			set.status = 201;

			return {
				status: "success",
				message: "Success create installment",
				data: newInstallment,
			};
		},
		{
			body: t.Object({
				amount: t.Number(),
				transactionPremiumClassId: t.String(),
			}),
		},
	)

	.post(
		"/manual",
		async ({ body, set, Role }) => {
			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message:
						"Kamu tidak punya akses untuk memperbarui cicilan secara manual",
				};
			}

			const { transactionPremiumClassId } = body;

			const result =
				await installmentPaymentServices.createManualInstallmentPaymentAndConfirm(
					transactionPremiumClassId,
				);

			set.status = 201;

			return {
				status: "success",
				message: "Cicilan berhasil diperbarui secara manual",
				data: result,
			};
		},
		{
			body: t.Object({
				transactionPremiumClassId: t.String(),
			}),
		},
	);
