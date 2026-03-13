import { treaty } from "@elysiajs/eden";
import type { App } from "../../../api/src/main";

const baseUrl =
	typeof window === "undefined" &&
	typeof process !== "undefined" &&
	process.env.INTERNAL_API_URL
		? process.env.INTERNAL_API_URL
		: import.meta.env.VITE_API_EDEN_URL;

// Debugging log to verify API URL and connectivity
if (typeof window !== "undefined") {
	console.log("API URL:", baseUrl);
} else {
	console.log("Server API URL:", baseUrl);
}

export const api = treaty<App>(baseUrl, {
	fetch: {
		credentials: "include",
	},
});

export const publicApi = treaty<App>(baseUrl);
