import { Elysia, t } from "elysia";
import {
	installmentPaymentServices,
	pointTransactionServices,
	transactionPremiumClassServices,
} from "../../../../application/instance.js";

export const webhooksRouter = new Elysia({
	prefix: "/webhooks",
})
	// Webhook endpoint for payment received (/api/v1/webhooks/payment-received)
	.post(
		"/payment-received",
		async ({ body, set }) => {
			const { event, data } = body;
			const productId = data.productId;

			console.log("event:", event);
			console.log("data:", data);

			// 🔹 Test webhook
			if (event === "testing") {
				set.status = 200;
				return { message: "Test webhook received successfully" };
			}

			// 🔹 Validasi event
			if (event !== "payment.received") {
				set.status = 400;
				return { message: "Unsupported event" };
			}

			// 🔹 Coba cari transaksi utama (FULL PAYMENT)
			const trx = await transactionPremiumClassServices
				.getOne(productId)
				.catch(() => null);

			if (trx) {
				// Jika ditemukan transaksi utama
				await transactionPremiumClassServices.confirmPayment(
					trx.id,
					trx.paymentPlan,
				);

				set.status = 200;
				return {
					status: "success",
					message: "Transaction (FULL/INSTALLMENT) confirmed",
				};
			}

			// 🔹 Kalau tidak ditemukan, coba cari sebagai cicilan (INSTALLMENT)
			const installment = await installmentPaymentServices
				.getOne(productId)
				.catch(() => null);

			if (installment) {
				await installmentPaymentServices.confirmInstallmentPayment(productId);

				set.status = 200;
				return {
					status: "success",
					message: "Installment payment confirmed",
				};
			}

			// 🔹 Jika bukan transaksi premium atau installment, coba top-up poin
			const pointTopup = await pointTransactionServices
				.confirmTopUp(productId)
				.catch(() => null);

			if (pointTopup) {
				set.status = 200;
				return {
					status: "success",
					message: "Point top-up confirmed",
				};
			}

			set.status = 404;
			return { message: "Transaksi tidak ditemukan di manapun" };
		},
		{
			body: t.Object({
				event: t.String(),
				data: t.Record(t.String(), t.Any()),
			}),
		},
	);
