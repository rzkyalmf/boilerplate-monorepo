import { treaty } from "@elysiajs/eden";
import type { App } from "../../../api/src/main";

export const api = treaty<App>(import.meta.env.VITE_API_EDEN_URL, {
	headers: {
		"Content-Type": "application/json",
	},
	fetch: {
		credentials: "include",
	},
});

export const publicApi = treaty<App>(import.meta.env.VITE_API_EDEN_URL, {
	headers: {
		"Content-Type": "application/json",
	},
});
