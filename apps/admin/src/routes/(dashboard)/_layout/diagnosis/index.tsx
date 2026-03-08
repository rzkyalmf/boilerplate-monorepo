import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Activity,
	ClipboardList,
	FileText,
	FlaskConical,
	Stethoscope,
} from "lucide-react";

export const Route = createFileRoute("/(dashboard)/_layout/diagnosis/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-8">
			<header className="space-y-1 text-center">
				<h1 className="text-2xl font-semibold text-gray-800">
					Diagnosis Management
				</h1>
				<p className="text-sm text-gray-500">
					Kelola berbagai komponen diagnosis mizaj untuk sistem analisis.
				</p>
			</header>

			<section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<Link
					to={"/diagnosis/tensi-formula" as never}
					className="rounded-xl border border-blue-100 bg-blue-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
						<Activity className="h-6 w-6 text-blue-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">Formula Tensi</h2>
					<p className="mt-2 text-sm text-gray-600">
						Kelola formula tensi untuk diagnosis.
					</p>
				</Link>
				<Link
					to={"/diagnosis/indication" as never}
					className="rounded-xl border border-emerald-100 bg-emerald-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
						<ClipboardList className="h-6 w-6 text-emerald-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">Indikasi</h2>
					<p className="mt-2 text-sm text-gray-600">
						Kelola kategori indikasi klinis.
					</p>
				</Link>
				<Link
					to={"/diagnosis/mizaj-category" as never}
					className="rounded-xl border border-purple-100 bg-purple-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
						<Stethoscope className="h-6 w-6 text-purple-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">
						Kategori Mizaj
					</h2>
					<p className="mt-2 text-sm text-gray-600">
						Kelola kategori mizaj dan detailnya.
					</p>
				</Link>
				<Link
					to={"/diagnosis/diseases" as never}
					className="rounded-xl border border-amber-100 bg-amber-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
						<FlaskConical className="h-6 w-6 text-amber-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">
						Penyakit & Formula
					</h2>
					<p className="mt-2 text-sm text-gray-600">
						Kelola penyakit dan treatment formula.
					</p>
				</Link>
				<Link
					to={"/diagnosis/result" as never}
					className="rounded-xl border border-slate-100 bg-slate-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
				>
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
						<FileText className="h-6 w-6 text-slate-600" />
					</div>
					<h2 className="text-lg font-semibold text-gray-900">
						Hasil Diagnosis
					</h2>
					<p className="mt-2 text-sm text-gray-600">
						Riwayat diagnosis soal dan tensi.
					</p>
				</Link>
			</section>
		</div>
	);
}
