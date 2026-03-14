import "dotenv/config";
import { cookie } from "@elysiajs/cookie";
import { cors } from "@elysiajs/cors";
import { node } from "@elysiajs/node";
import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { authRouter } from "./presentation/routers/auth/auth.router.js";
import { protectedRouter } from "./presentation/routers/protected/protected.router.js";
import { publicRouter } from "./presentation/routers/public/public.router.js";

const port = Number(process.env.PORT ?? 8000);

const app = new Elysia({ adapter: node() })
	.onError(({ code, error, set }) => {
		console.log(
			JSON.stringify(
				{
					event: "Global error handler triggered",
					code: code,
					message: error instanceof Error ? error.message : "Unknown error",
					timestamp: new Date().toLocaleString("id-ID", {
						timeZone: "Asia/Jakarta",
					}),
					status:
						error && typeof error === "object" && "status" in error
							? (error as { status?: number }).status
							: null,
				},
				null,
				2,
			),
		);

		set.headers["Content-Type"] = "application/json";

		if (error instanceof Error) {
			return {
				status: "error",
				message: error.message,
			};
		}

		set.status = 500;
		return {
			status: "error",
			message: "Internal server error",
		};
	})

	.use(cors())
	.use(cookie())
	.use(
		swagger({
			path: "/docs",
		}),
	)

	.group("/api", (app) =>
		app.use(authRouter).use(publicRouter).use(protectedRouter),
	)
	.listen(port);

export type App = typeof app;

console.log(`🚀 Server is running on port ${port}`);
console.log(`📍 Local: http://localhost:${port}`);
console.log(`📖 API Docs: http://localhost:${port}/docs`);
