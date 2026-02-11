import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/practicum-class/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Kelas Praktikum</h1>
			<p className="mt-1 text-sm text-gray-500">
				Sesi praktikum untuk mempraktikkan materi secara langsung.
			</p>
		</>
	);
}
