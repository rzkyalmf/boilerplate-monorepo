import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-2xl font-semibold text-gray-800">
					Dashboard Admin
				</h1>
				<p className="text-sm text-gray-500">
					Pusat ringkas aktivitas dan data operasional.
				</p>
			</header>

			<section className="grid gap-4 md:grid-cols-3">
				<div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
					<p className="text-xs text-gray-400">Pengguna Aktif</p>
					<p className="text-2xl font-semibold text-gray-800">2.145</p>
				</div>
				<div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
					<p className="text-xs text-gray-400">Kelas Premium</p>
					<p className="text-2xl font-semibold text-gray-800">48</p>
				</div>
				<div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
					<p className="text-xs text-gray-400">Transaksi Hari Ini</p>
					<p className="text-2xl font-semibold text-gray-800">156</p>
				</div>
			</section>

			<section className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-6 text-sm text-gray-500">
				Tambahkan widget admin sesuai kebutuhan operasional di sini.
			</section>
		</div>
	);
}
