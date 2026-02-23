import { createFileRoute } from "@tanstack/react-router";
import { HistoryTable } from "@/features/mizaj-scanner/components/HistoryTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/history/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<main className="min-h-full flex flex-col items-center p-6 bg-white space-y-10">
			<section className="text-center flex items-center flex-col justify-center mx-auto gap-3 max-w-2xl">
				<h2 className="text-2xl font-semibold">Riwayat Analisis</h2>
				<p className="text-gray-600 text-lg">
					Lihat riwayat hasil analisis mizaj dan tensi Anda sebelumnya.
				</p>
			</section>

			<section className="w-full">
				<HistoryTable />
			</section>
		</main>
	);
}
