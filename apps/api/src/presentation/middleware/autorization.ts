import { Elysia } from "elysia";
import { authServices } from "../../application/instance.js";
import { AutorizationError } from "../../infrastructure/entity/errors.js";

export const authMiddleware = new Elysia().derive(
	{ as: "global" },
	async ({ headers, cookie }) => {
		const adminCookieToken = (cookie?.admin_token?.value ?? "") as string;
		const userCookieToken = (cookie?.token?.value ?? "") as string;

		const authHeader = (headers.authorization ?? "") as string;

		const token =
			adminCookieToken ||
			userCookieToken ||
			authHeader.replace(/^Bearer\s+/i, "");

		if (!token) {
			throw new AutorizationError("Token not provided");
		}

		const user = await authServices.verifyAccessToken(token);

		return {
			userId: user.id,
			Role: user.role,
		};
	},
);
