import { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";
import "./styles.css";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: false,
			// Handle query errors globally too (like getMe)
			throwOnError: (error) => {
				const errorMessage =
					error instanceof Error ? error.message : String(error);

				if (
					errorMessage.includes("401") ||
					errorMessage.toLowerCase().includes("unauthorized") ||
					errorMessage.toLowerCase().includes("token is blacklisted") ||
					errorMessage.toLowerCase().includes("token not provided")
				) {
					// Redirect to login
					window.location.href = "/login";
					return false; // Don't throw to React boundary, handle redirect
				}
				return true; // Let other errors bubble up
			},
		},
		mutations: {
			onError: (error) => {
				const errorMessage =
					error instanceof Error ? error.message : String(error);

				// Handle global error, especially 401 Unauthorized
				if (
					errorMessage.includes("401") ||
					errorMessage.toLowerCase().includes("unauthorized") ||
					errorMessage.toLowerCase().includes("token is blacklisted") ||
					errorMessage.toLowerCase().includes("token not provided")
				) {
					// Redirect to login on auth error
					window.location.href = "/login";
				}
			},
		},
	},
});

export function getRouter() {
	const router = createTanStackRouter({
		routeTree,
		context: {
			queryClient,
		},
		defaultPreload: "intent",
		scrollRestoration: true,
		defaultStructuralSharing: true,
		defaultPreloadStaleTime: 0,
	});

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
