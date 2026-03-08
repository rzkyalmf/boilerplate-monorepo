import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, FileText } from "lucide-react";

export const Route = createFileRoute("/(dashboard)/_layout/diagnosis/result/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-8">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Hasil Diagnosis</h1>
				<p className="text-sm text-gray-500">
					Lihat hasil diagnosis untuk metode soal dan tensi.
				</p>
			</header>

			<div className="flex items-center justify-between">
				<Button variant="outline" asChild>
					<Link to={"/diagnosis" as never}>Kembali</Link>
				</Button>
			</div>

			<section className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Link
					to={"/diagnosis/result/questions" as never}
					className="rounded-xl border border-blue-100 bg-blue-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
						<FileText className="h-6 w-6 text-blue-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">
						Hasil Diagnosis (Soal)
					</h2>
					<p className="mt-2 text-sm text-gray-600">
						Riwayat diagnosis berbasis soal.
					</p>
				</Link>
				<Link
					to={"/diagnosis/result/tekanan-darah" as never}
					className="rounded-xl border border-rose-100 bg-rose-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
						<Activity className="h-6 w-6 text-rose-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">Hasil Tensi</h2>
					<p className="mt-2 text-sm text-gray-600">
						Riwayat diagnosis berbasis tensi.
					</p>
				</Link>
			</section>
		</div>
	);
}
