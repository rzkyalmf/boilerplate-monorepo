import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEbookSignedUrl, useOneEbook } from "@/features/ebook/api/queries";
import { PdfCanvasViewer } from "@/features/ebook/components/PdfCanvasViewer";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/$slug/read")({
	component: EbookReadPage,
});

function EbookReadPage() {
	const { slug } = Route.useParams();
	const { data: ebook } = useOneEbook(slug);
	const {
		data: signedUrl,
		isLoading: isUrlLoading,
		error,
	} = useEbookSignedUrl(slug);

	if (!ebook) {
		return (
			<div className="flex items-center justify-center min-h-[50vh]">
				<div className="text-center">
					<p className="text-lg font-medium text-gray-900">
						Ebook tidak ditemukan
					</p>
					<Link
						to="/ebook"
						className="text-emerald-600 hover:underline mt-2 inline-block"
					>
						Kembali ke Katalog
					</Link>
				</div>
			</div>
		);
	}

	return (
		<main className="min-h-full bg-gradient-to-b from-gray-50 to-white py-8">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
				<section className="flex items-center justify-between gap-3">
					<div className="space-y-1">
						<h1 className="text-2xl font-bold text-gray-900">{ebook.title}</h1>
						<p className="text-sm text-gray-600">
							Gunakan kontrol di bawah untuk zoom dan pindah halaman.
						</p>
					</div>
					<Link
						to="/ebook/$slug"
						params={{ slug }}
						className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali
					</Link>
				</section>

				<section className="w-full">
					{isUrlLoading ? (
						<div className="flex justify-center p-12">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
						</div>
					) : signedUrl ? (
						<PdfCanvasViewer src={signedUrl} />
					) : (
						<div className="text-center p-8 bg-red-50 rounded-lg border border-red-100">
							<p className="text-red-600 font-medium">
								{error
									? "Gagal memuat URL ebook."
									: "Anda tidak memiliki akses ke ebook ini."}
							</p>
						</div>
					)}
				</section>
			</div>
		</main>
	);
}
