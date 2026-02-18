import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import type { Ebook } from "@/features/ebook/api/queries";

interface EbookCardProps {
	ebook: Ebook;
}

function normalizeStatus(item: Ebook) {
	const status = item.purchaseStatus?.toUpperCase();
	if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") {
		return status;
	}
	return null;
}

export const EbookCard = ({ ebook }: EbookCardProps) => {
	const resolveAssetHref = (p?: string | null) => {
		if (!p) return "";
		if (p.startsWith("http")) return p;
		const base = import.meta.env.VITE_S3_URL;
		return base ? `${base}/${p}` : p;
	};

	const coverHref = resolveAssetHref(ebook.coverPath);
	const slugOrId = ebook.slug || ebook.id;
	const authorLabel = ebook.author?.trim() ?? "";
	const statusLabel = normalizeStatus(ebook);

	const statusClassName = (() => {
		switch (statusLabel) {
			case "APPROVED":
				return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
			case "PENDING":
				return "bg-amber-50 text-amber-700 ring-amber-600/20";
			case "REJECTED":
				return "bg-rose-50 text-rose-700 ring-rose-600/20";
			default:
				return "";
		}
	})();

	return (
		<Link
			to={`/ebook/${slugOrId}` as never}
			className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col h-full"
		>
			<div className="aspect-[3/4] bg-gray-100 overflow-hidden">
				{coverHref ? (
					<img
						src={coverHref}
						alt={`Cover ebook ${ebook.title}`}
						className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
					/>
				) : (
					<div className="w-full h-full flex items-center justify-center">
						<div className="text-center px-4">
							<div className="text-sm font-semibold text-gray-700 line-clamp-3">
								{ebook.title}
							</div>
						</div>
					</div>
				)}
			</div>

			<div className="p-4 flex flex-col gap-3 flex-1">
				<div className="min-h-0 flex-1">
					<div className="flex items-start justify-between gap-3">
						<h6 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">
							{ebook.title}
						</h6>
						{statusLabel && (
							<span
								className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${statusClassName}`}
							>
								{statusLabel}
							</span>
						)}
					</div>

					{authorLabel ? (
						<div className="mt-2 flex items-center gap-1 text-xs text-gray-600 min-w-0">
							<UserRound className="h-3.5 w-3.5 text-gray-400 shrink-0" />
							<span className="line-clamp-1">{authorLabel}</span>
						</div>
					) : (
						<p className="mt-1 text-xs text-gray-600">-</p>
					)}

					<p className="mt-2 text-xs text-gray-500 leading-relaxed line-clamp-3">
						{ebook.description ?? "-"}
					</p>
				</div>
			</div>
		</Link>
	);
};
