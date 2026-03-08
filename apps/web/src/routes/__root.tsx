import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Link,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { Toaster } from "react-hot-toast";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "ITHBI Platform",
			},
		],
	}),
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
});

function NotFoundComponent() {
	return (
		<div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900 px-4">
			<h1 className="text-6xl font-bold text-emerald-600 mb-4">404</h1>
			<h2 className="text-2xl font-semibold mb-6">Halaman Tidak Ditemukan</h2>
			<p className="text-gray-600 mb-8 text-center max-w-md">
				Maaf, halaman yang Anda cari tidak dapat ditemukan atau telah
				dipindahkan.
			</p>
			<Link
				to="/"
				className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-md transition-colors font-medium"
			>
				Kembali ke Beranda
			</Link>
		</div>
	);
}

function RootComponent() {
	const { queryClient } = Route.useRouteContext();

	return (
		<RootDocument>
			<QueryClientProvider client={queryClient}>
				<Toaster />
				<Outlet />
			</QueryClientProvider>
		</RootDocument>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="id">
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
