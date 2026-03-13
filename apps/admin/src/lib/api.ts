import { createApiClient } from "@ithbi/api-client";

// import type { App } from "../../../api/src/main";

// biome-ignore lint/suspicious/noExplicitAny: Temporary fix to avoid server-side type leakage
const { api, publicApi } = createApiClient<any>(
	import.meta.env.VITE_API_EDEN_URL,
);

export { api, publicApi };
