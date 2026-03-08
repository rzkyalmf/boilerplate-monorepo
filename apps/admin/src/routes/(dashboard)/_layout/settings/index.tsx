import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/settings/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-4">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">
					Pengaturan Admin
				</h1>
				<p className="text-sm text-gray-500">
					Konfigurasi hak akses dan preferensi admin.
				</p>
			</header>

			<div className="rounded-lg border border-gray-100 bg-white p-4 text-sm text-gray-500">
				Pengaturan admin akan ditampilkan di sini.
			</div>
		</div>
	);
}
