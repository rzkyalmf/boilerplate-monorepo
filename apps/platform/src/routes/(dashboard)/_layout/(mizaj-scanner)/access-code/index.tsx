import { createFileRoute } from "@tanstack/react-router";

import { AccessCodeInfo } from "@/features/mizaj-scanner/components/access-code/AccessCodeInfo";
import { CodesTable } from "@/features/mizaj-scanner/components/access-code/CodesTable";
import { CreateCodeForm } from "@/features/mizaj-scanner/components/access-code/CreateCodeForm";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/access-code/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<main className="min-h-full flex flex-col items-center p-2 bg-white space-y-10">
			<section className="text-center flex items-center flex-col justify-center mx-auto gap-3 max-w-2xl">
				<h2 className="text-2xl font-semibold">
					Buat & Salin Kode Akses untuk Analisis Mizaj
				</h2>
				<p className="text-gray-600 text-lg">
					Generate kode akses untuk analisis mizaj menggunakan poin Anda. Kode
					ini dapat diberikan kepada pasien/klien.
				</p>
			</section>

			<div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl">
				<section className="w-full">
					<CreateCodeForm />
				</section>

				<section className="w-full">
					<AccessCodeInfo />
				</section>
			</div>

			<section className="w-full">
				<h6 className="font-semibold text-center mb-5 text-xl">Semua Kode</h6>
				<CodesTable />
			</section>
		</main>
	);
}
