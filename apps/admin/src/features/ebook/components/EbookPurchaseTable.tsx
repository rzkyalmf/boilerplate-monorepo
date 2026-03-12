import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import type { EbookPurchaseAdminItem } from "@/features/ebook/api/queries";
import { formatDate } from "@/utils/dates-format";

type EbookPurchaseTableProps = {
	data: EbookPurchaseAdminItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onApprove: (item: EbookPurchaseAdminItem) => void;
	onReject: (item: EbookPurchaseAdminItem) => void;
	onDelete: (item: EbookPurchaseAdminItem) => void;
};

type EbookPurchaseRow = EbookPurchaseAdminItem & {
	id: string;
	rowIndex: number;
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

export function EbookPurchaseTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onApprove,
	onReject,
	onDelete,
}: EbookPurchaseTableProps) {
	const rows: EbookPurchaseRow[] = data.map((item, index) => ({
		...item,
		id: item.purchaseId,
		rowIndex: index + 1,
	}));

	return (
		<DataTable<EbookPurchaseRow>
			data={rows}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Tidak ada pembelian ebook."
			columns={[
				{
					header: "No",
					cell: (item) => `${item.rowIndex}.`,
					className: "text-center w-16",
				},
				{
					header: "Email",
					cell: (item) => item.user.email,
				},
				{
					header: "Ebook",
					cell: (item) => item.ebook.title,
				},
				{
					header: "Harga",
					cell: (item) => formatCurrency(item.amount),
					className: "text-right",
				},
				{
					header: "Status",
					cell: (item) => <Badge variant="outline">{item.status}</Badge>,
					className: "text-center",
				},
				{
					header: "Bukti",
					cell: (item) => {
						const proofHref = resolveAssetHref(item.paymentProofPath);
						return (
							<Button
								size="sm"
								variant="outline"
								asChild={Boolean(proofHref)}
								disabled={!proofHref}
							>
								{proofHref ? (
									<a href={proofHref} target="_blank" rel="noreferrer">
										Lihat
									</a>
								) : (
									<span>Lihat</span>
								)}
							</Button>
						);
					},
					className: "text-center",
				},
				{
					header: "Dibuat",
					cell: (item) => formatDate(item.createdAt),
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => {
						const proofHref = resolveAssetHref(item.paymentProofPath);
						const status = item.status?.toUpperCase?.() ?? item.status;
						const isApproved = status === "APPROVED";
						const isRejected = status === "REJECTED";
						return (
							<div className="flex items-center justify-end gap-2">
								<Button
									size="sm"
									variant="outline"
									onClick={() => onApprove(item)}
									disabled={isApproved || !proofHref}
								>
									Approve
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onReject(item)}
									disabled={isRejected || !proofHref}
								>
									Reject
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onDelete(item)}
								>
									Hapus
								</Button>
							</div>
						);
					},
					className: "text-right",
				},
			]}
			mobileRenderer={(item) => {
				const proofHref = resolveAssetHref(item.paymentProofPath);
				const status = item.status?.toUpperCase?.() ?? item.status;
				const isApproved = status === "APPROVED";
				const isRejected = status === "REJECTED";
				return (
					<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
						<div>
							<p className="text-base font-semibold text-gray-900">
								{item.user.email}
							</p>
							<p className="text-sm text-gray-500">{item.ebook.title}</p>
						</div>
						<div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
							<div>Harga: {formatCurrency(item.amount)}</div>
							<div>Status: {item.status}</div>
							<div>Dibuat: {formatDate(item.createdAt)}</div>
						</div>
						<div className="flex flex-wrap items-center gap-2">
							<Button
								size="sm"
								variant="outline"
								asChild={Boolean(proofHref)}
								disabled={!proofHref}
							>
								{proofHref ? (
									<a href={proofHref} target="_blank" rel="noreferrer">
										Lihat Bukti
									</a>
								) : (
									<span>Lihat Bukti</span>
								)}
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onApprove(item)}
								disabled={isApproved || !proofHref}
							>
								Approve
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onReject(item)}
								disabled={isRejected || !proofHref}
							>
								Reject
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onDelete(item)}
							>
								Hapus
							</Button>
						</div>
					</div>
				);
			}}
		/>
	);
}
