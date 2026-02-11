import { Elysia, t } from "elysia";
import { affiliateServices } from "../../../application/instance.js";

export const affiliatePublicRouter = new Elysia({
	prefix: "/affiliate",
})
	// Track affiliate clicks (POST /api/v1/affiliate/clicks)
	.post(
		"/clicks",
		async ({ set, body }) => {
			const { referralCode } = body;

			await affiliateServices.trackClick(referralCode);

			set.status = 200;
			return {
				status: "success",
				message: "Click tracked successfully",
			};
		},
		{
			body: t.Object({
				referralCode: t.String({
					minLength: 1,
					error: "Referral code is required",
				}),
			}),
		},
	);
