import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/mizaj-scanner/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Mizaj Scanner</h1>
			<p className="mt-1 text-sm text-gray-500">
				Lakukan analisis mizaj menggunakan scanner.
			</p>
		</>
	);
}
