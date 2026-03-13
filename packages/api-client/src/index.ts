import { treaty } from "@elysiajs/eden";
import type { Elysia } from "elysia";

type EdenClient<T> = ReturnType<typeof treaty<T & Elysia>>;

export const createApiClient = <T>(baseUrl: string) => {
	const api = treaty(baseUrl, {
		fetch: {
			credentials: "include",
		},
	}) as EdenClient<T>;

	const publicApi = treaty(baseUrl) as EdenClient<T>;

	return { api, publicApi };
};
