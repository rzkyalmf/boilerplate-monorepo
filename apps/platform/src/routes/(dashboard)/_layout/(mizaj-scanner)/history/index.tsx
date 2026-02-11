import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/history/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Riwayat Analisis</h1>
			<p className="mt-1 text-sm text-gray-500">
				Lihat riwayat hasil analisis sebelumnya.
			</p>
		</>
	);
}
