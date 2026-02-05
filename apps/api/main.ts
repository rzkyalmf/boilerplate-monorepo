import { node } from "@elysiajs/node";
import { Elysia } from "elysia";

new Elysia({ adapter: node() })
	.get("/", () => ({ hello: "Node.js👋" }))
	.listen(8000);

console.log(`Listening on http://localhost:8000`);
