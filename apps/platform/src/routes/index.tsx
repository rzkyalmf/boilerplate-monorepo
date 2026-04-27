import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/" as never)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-6">
			<div className="text-center">
				<h1 className="text-3xl font-semibold text-gray-900">
					Platform NukilanSalaf
				</h1>
				<p className="mt-3 text-sm text-gray-600">
					Struktur dasar siap untuk diisi ulang.
				</p>
				<div className="mt-6 flex items-center justify-center gap-3">
					<Link
						to={"/dashboard" as never}
						className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
					>
						Ke Dashboard
					</Link>
					<Link
						to={"/playground" as never}
						className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
					>
						Ke Playground
					</Link>
				</div>
			</div>
		</main>
	);
}
