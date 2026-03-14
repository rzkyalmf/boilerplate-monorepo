import { treaty } from "@elysiajs/eden";
import type { App } from "../../../api/src/main";

const baseUrl = import.meta.env.VITE_API_EDEN_URL;

export const api = treaty<App>(baseUrl, {
	fetch: {
		credentials: "include",
	},
});

export const publicApi = treaty<App>(baseUrl);
