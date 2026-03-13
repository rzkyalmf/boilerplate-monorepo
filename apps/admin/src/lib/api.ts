import { createApiClient } from "@ithbi/api-client";
import type { App } from "../../../api/src/main";

const { api, publicApi } = createApiClient<App>(
	import.meta.env.VITE_API_EDEN_URL,
);

export { api, publicApi };
