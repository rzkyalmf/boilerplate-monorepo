import { buttonVariants } from "@/components/ui/button";
import { useOneEbook } from "@/features/ebook/api/queries";
import { EbookPurchaseDialogButton } from "@/features/ebook/components/EbookPurchaseDialogButton";
import { currencyFormat } from "@/lib/currency-format";
import { cn } from "@/lib/utils";
import "@/styles/course-layout.css";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	BookOpen,
	CalendarDays,
	FileText,
	UserRound,
} from "lucide-react";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/$slug/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams();
	const { data: ebook, isLoading } = useOneEbook(slug);

	if (isLoading) {
		return (
			<div className="course-loading">
				<div className="course-spinner" />
			</div>
		);
	}

	if (!ebook) {
		return (
			<div className="course-empty-state">
				<h3 className="course-empty-title">E-Book tidak ditemukan</h3>
				<Link to="/ebook" className="mt-4 text-emerald-600 hover:underline">
					Kembali ke Katalog
				</Link>
			</div>
		);
	}

	const resolveAssetHref = (p?: string | null) => {
		if (!p) return "";
		if (p.startsWith("http")) return p;
		const base = import.meta.env.VITE_S3_URL;
		return base ? `${base}/${p}` : p;
	};

	const coverHref = resolveAssetHref(ebook.coverPath);
	const hasSample = Boolean(ebook.samplePdf);

	const purchaseStatus = ebook.purchaseStatus?.toUpperCase();
	const statusLabel =
		purchaseStatus === "PENDING" ||
		purchaseStatus === "APPROVED" ||
		purchaseStatus === "REJECTED"
			? purchaseStatus
			: null;

	const statusClassName =
		statusLabel === "APPROVED"
			? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
			: statusLabel === "PENDING"
				? "bg-amber-50 text-amber-700 ring-amber-600/20"
				: statusLabel === "REJECTED"
					? "bg-rose-50 text-rose-700 ring-rose-600/20"
					: "";

	const canAccessFile = statusLabel === "APPROVED" && Boolean(ebook.filePath);
	const authorLabel = ebook.author?.trim() ?? "";

	return (
		<main className="min-h-full py-8">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="mb-6 flex items-center justify-between gap-4">
					<Link
						to="/ebook"
						className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke Katalog
					</Link>
				</div>

				<div className="lg:grid lg:grid-cols-2 lg:gap-10 p-6 lg:p-8">
					{/* Left Column: Cover */}
					<div className="mb-8 lg:mb-0 space-y-4">
						<div className="aspect-[2/3] bg-gray-100 rounded-xl overflow-hidden ring-1 ring-gray-100">
							{coverHref ? (
								<img
									src={coverHref}
									alt={`Cover ebook ${ebook.title}`}
									className="w-full h-full object-cover"
								/>
							) : (
								<div className="w-full h-full flex items-center justify-center">
									<div className="text-center px-6">
										<div className="text-lg font-semibold text-gray-800">
											{ebook.title}
										</div>
									</div>
								</div>
							)}
						</div>
					</div>

					{/* Right Column: Details */}
					<div className="space-y-6">
						<div className="space-y-3">
							<div className="flex items-start justify-between gap-3">
								<h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
									{ebook.title}
								</h1>
								{statusLabel && (
									<span
										className={cn(
											"shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
											statusClassName,
										)}
									>
										{statusLabel}
									</span>
								)}
							</div>

							{authorLabel ? (
								<div className="flex items-center gap-2 text-sm text-gray-600">
									<UserRound className="h-4 w-4 text-gray-400" />
									<span className="font-medium text-gray-800">
										{authorLabel}
									</span>
								</div>
							) : (
								<p className="text-sm text-gray-600">-</p>
							)}

							<div className="rounded-xl bg-emerald-50 ring-1 ring-emerald-100 px-4 py-3">
								<p className="text-xs font-medium text-emerald-700">Harga</p>
								<p className="mt-0.5 text-2xl font-bold text-emerald-700">
									{currencyFormat(ebook.price)}
								</p>
							</div>
						</div>

						<div>
							<h2 className="text-base font-semibold text-gray-900 mb-2">
								Deskripsi
							</h2>
							<p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
								{ebook.description ?? "Belum ada deskripsi."}
							</p>
						</div>

						<div>
							<h2 className="text-base font-semibold text-gray-900 mb-2">
								Detail Ebook
							</h2>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
								<div className="rounded-xl bg-gray-50 ring-1 ring-gray-100 px-4 py-3">
									<div className="flex items-center gap-2 text-xs font-medium text-gray-600">
										<BookOpen className="h-4 w-4 text-gray-400" />
										Jumlah Halaman
									</div>
									<p className="mt-1 text-sm font-semibold text-gray-900">
										{typeof ebook.pages === "number"
											? `${String(ebook.pages)} halaman`
											: "-"}
									</p>
								</div>

								<div className="rounded-xl bg-gray-50 ring-1 ring-gray-100 px-4 py-3">
									<div className="flex items-center gap-2 text-xs font-medium text-gray-600">
										<CalendarDays className="h-4 w-4 text-gray-400" />
										Tahun Terbit
									</div>
									<p className="mt-1 text-sm font-semibold text-gray-900">
										{ebook.publishYear ? String(ebook.publishYear) : "-"}
									</p>
								</div>
							</div>
						</div>

						<div className="space-y-3 pt-2">
							{hasSample ? (
								<a
									href={resolveAssetHref(ebook.samplePdf)}
									target="_blank"
									rel="noopener noreferrer"
									className={cn(
										buttonVariants({ variant: "outline" }),
										"w-full gap-2",
									)}
								>
									<FileText className="h-4 w-4" />
									Lihat Sample PDF
								</a>
							) : null}

							{canAccessFile ? (
								<Link
									to="/ebook/$slug/read"
									params={{ slug: ebook.slug || ebook.id }}
									className={cn(buttonVariants(), "w-full gap-2")}
								>
									<BookOpen className="h-4 w-4" />
									Baca Ebook
								</Link>
							) : (
								<EbookPurchaseDialogButton
									slugOrId={ebook.slug || ebook.id}
									price={ebook.price}
									uniqueCode={ebook.code}
									disabled={statusLabel === "PENDING"}
								/>
							)}
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}
