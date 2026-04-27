import { cors } from "@elysiajs/cors";
import { node } from "@elysiajs/node";
import { swagger } from "@elysiajs/swagger";
import "dotenv/config";
import { Elysia } from "elysia";
import { healthRoutes } from "./modules/health/health.routes.js";
import { sampleRoutes } from "./modules/sample/index.js";
import { usersRoutes } from "./modules/users/index.js";
import { toHttpErrorResponse } from "./shared/errors/app-error.js";

const port = Number(process.env.PORT ?? 8000);

const app = new Elysia({ adapter: node() })
	.onError(({ error, set }) => {
		set.headers["Content-Type"] = "application/json";
		const response = toHttpErrorResponse(error);
		set.status = response.statusCode;
		return response.body;
	})
	.use(cors())
	.use(
		swagger({
			path: "/docs",
		}),
	)
	.get("/", () => ({
		name: "api-nukilansalaf",
		status: "ok",
	}))
	.group("/api/v1", (group) =>
		group.use(healthRoutes).use(sampleRoutes).use(usersRoutes),
	)
	.listen(port);

export type App = typeof app;

console.log(`🚀 Server is running on port ${port}`);
console.log(`📍 Local: http://localhost:${port}`);
console.log(`📖 API Docs: http://localhost:${port}/docs`);
