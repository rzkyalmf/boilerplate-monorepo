import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@ithbi/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import type { EbookAdminItem } from "@/features/ebook/api/queries";

type EbookTableProps = {
	data: EbookAdminItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onEdit: (item: EbookAdminItem) => void;
	onDelete: (item: EbookAdminItem) => void;
	onToggleActive: (item: EbookAdminItem) => void;
	onOpenFile: (item: EbookAdminItem) => void;
};

const resolveAssetHref = (path?: string | null) => {
	if (!path) return "";
	if (path.startsWith("http")) return path;
	const base = import.meta.env.VITE_S3_URL;
	return base ? `${base}/${path}` : path;
};

const formatCurrency = (value?: number | null) => {
	if (!value && value !== 0) return "-";
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(value);
};

export function EbookTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onEdit,
	onDelete,
	onToggleActive,
	onOpenFile,
}: EbookTableProps) {
	return (
		<DataTable
			data={data}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada ebook."
			columns={[
				{
					header: "Judul",
					cell: (item) => (
						<div className="space-y-1">
							<p className="font-semibold text-gray-900">{item.title}</p>
							<p className="text-xs text-gray-500">
								{item.author ?? "-"} • {item.publishYear ?? "-"}
							</p>
						</div>
					),
				},
				{
					header: "Harga",
					cell: (item) => formatCurrency(item.price),
					className: "text-right",
				},
				{
					header: "Halaman",
					cell: (item) =>
						typeof item.pages === "number" ? String(item.pages) : "-",
					className: "text-center",
				},
				{
					header: "Status",
					cell: (item) =>
						item.isActive ? (
							<span className="text-emerald-600">Aktif</span>
						) : (
							<span className="text-gray-400">Nonaktif</span>
						),
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => (
						<div className="flex items-center justify-end gap-2">
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button size="icon" variant="outline">
										<MoreHorizontal className="h-4 w-4" />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-48">
									<DropdownMenuItem
										onClick={() => onOpenFile(item)}
										disabled={!item.filePath}
									>
										File PDF
									</DropdownMenuItem>
									<DropdownMenuItem asChild disabled={!item.samplePdf}>
										<a
											href={resolveAssetHref(item.samplePdf)}
											target="_blank"
											rel="noreferrer"
											className="flex items-center gap-2"
										>
											Sample PDF
										</a>
									</DropdownMenuItem>
									<DropdownMenuItem asChild disabled={!item.coverPath}>
										<a
											href={resolveAssetHref(item.coverPath)}
											target="_blank"
											rel="noreferrer"
											className="flex items-center gap-2"
										>
											Cover
										</a>
									</DropdownMenuItem>
									<DropdownMenuItem onClick={() => onToggleActive(item)}>
										{item.isActive ? "Nonaktifkan" : "Aktifkan"}
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
							<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
								Edit
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onDelete(item)}
							>
								Hapus
							</Button>
						</div>
					),
					className: "text-right",
				},
			]}
			mobileRenderer={(item) => (
				<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
					<div>
						<p className="text-base font-semibold text-gray-900">
							{item.title}
						</p>
						<p className="text-sm text-gray-500">
							{item.author ?? "-"} • {item.publishYear ?? "-"}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
						<div>Harga: {formatCurrency(item.price)}</div>
						<div>Halaman: {item.pages ?? "-"}</div>
						<div>Status: {item.isActive ? "Aktif" : "Nonaktif"}</div>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => onOpenFile(item)}
							disabled={!item.filePath}
						>
							File PDF
						</Button>
						<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
							Edit
						</Button>
						<Button size="sm" variant="outline" onClick={() => onDelete(item)}>
							Hapus
						</Button>
					</div>
				</div>
			)}
		/>
	);
}
