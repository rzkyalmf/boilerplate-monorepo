import { createFileRoute } from "@tanstack/react-router";
import { Construction } from "lucide-react";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(settings)/affiliate/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-lg mx-auto">
			<div className="h-16 w-16 rounded-2xl bg-amber-50 flex items-center justify-center mb-6">
				<Construction className="h-8 w-8 text-amber-600" />
			</div>

			<h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">
				Sedang Dalam Perbaikan
			</h1>
			<p className="text-gray-500 mb-8 leading-relaxed">
				Halaman Affiliate sedang dalam proses pengembangan dan perbaikan untuk
				memberikan pengalaman yang lebih baik. Silakan kembali lagi nanti.
			</p>

			<div className="inline-flex items-center justify-center rounded-full bg-gray-100 px-4 py-1.5">
				<span className="relative flex h-2 w-2 mr-2">
					<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
					<span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
				</span>
				<span className="text-xs font-medium text-gray-600">
					Maintenance Mode
				</span>
			</div>
		</div>
	);
}
