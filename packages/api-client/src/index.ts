import { treaty } from "@elysiajs/eden";

export const createApiClient = <_T>(baseUrl: string) => {
	const api = treaty(baseUrl, {
		fetch: {
			credentials: "include",
		},
		// biome-ignore lint/suspicious/noExplicitAny: Force cast to any to bypass complex Elysia type constraints
	}) as any;

	// biome-ignore lint/suspicious/noExplicitAny: Force cast to any to bypass complex Elysia type constraints
	const publicApi = treaty(baseUrl) as any;

	// biome-ignore lint/suspicious/noExplicitAny: Return any to avoid type mismatch
	return { api, publicApi } as any;
};
