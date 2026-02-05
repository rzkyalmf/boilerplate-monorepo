import { node } from "@elysiajs/node";
import { Elysia } from "elysia";

const app = new Elysia({ adapter: node() })
	.get("/", () => ({ hello: "Node.js👋" }))
	.listen(8000);

console.log(`Listening on http://localhost:8000`);

export type App = typeof app;
