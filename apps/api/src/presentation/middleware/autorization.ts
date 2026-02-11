import { Elysia } from "elysia";
import { authServices } from "../../application/instance.js";
import { AutorizationError } from "../../infrastructure/entity/errors.js";

export const authMiddleware = new Elysia().derive(
	{ as: "global" },
	async ({ headers }) => {
		const token = headers.authorization?.split(" ")[1];

		if (!token) {
			throw new AutorizationError("Token not provided");
		}

		const user = await authServices.verifyAccessToken(token);

		return { userId: user.id, Role: user.role };
	},
);
