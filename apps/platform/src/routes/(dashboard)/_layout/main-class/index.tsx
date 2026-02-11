import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/main-class/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Kelas Utama</h1>
			<p className="mt-1 text-sm text-gray-500">
				Daftar kelas utama yang sedang Anda ikuti.
			</p>
		</>
	);
}
