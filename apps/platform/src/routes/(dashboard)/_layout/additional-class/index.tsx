import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/additional-class/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Kelas Tambahan</h1>
			<p className="mt-1 text-sm text-gray-500">
				Program tambahan untuk mempercepat proses belajar Anda.
			</p>
		</>
	);
}
