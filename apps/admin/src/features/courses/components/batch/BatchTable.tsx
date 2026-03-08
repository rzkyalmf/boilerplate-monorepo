import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@ithbi/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import { ChartLine, MoreHorizontal } from "lucide-react";
import type { BatchListItem } from "@/features/courses/api/queries";

type BatchTableProps = {
	data: BatchListItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	classId: string;
	onEdit: (item: BatchListItem) => void;
	onDelete: (item: BatchListItem) => void;
	onToggleActive: (item: BatchListItem) => void;
	onAddTransaction: (item: BatchListItem) => void;
};

type BatchRow = BatchListItem & { id: string };

const hasBatchDetail = (
	item: BatchListItem,
): item is BatchListItem & {
	batchPremiumClassId: string;
	batchName?: string;
	date?: string;
	batchActive: boolean;
	totalTransactions: number;
	totalPaidTransactions: number;
} => "batchPremiumClassId" in item;

export function BatchTable({
	data,
	isLoading,
	isError,
	errorMessage,
	classId,
	onEdit,
	onDelete,
	onToggleActive,
	onAddTransaction,
}: BatchTableProps) {
	const rows = data.map((item) => ({
		...item,
		id:
			("batchPremiumClassId" in item && item.batchPremiumClassId) ||
			("id" in item && item.id) ||
			item.batchId ||
			"",
	})) as BatchRow[];

	return (
		<DataTable<BatchRow>
			data={rows}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada batch."
			columns={[
				{
					header: "Batch",
					cell: (item) =>
						hasBatchDetail(item) ? (item.batchName ?? "-") : "-",
				},
				{
					header: "Tanggal",
					cell: (item) => (hasBatchDetail(item) ? (item.date ?? "-") : "-"),
				},
				{
					header: "Transaksi",
					cell: (item) =>
						hasBatchDetail(item) ? String(item.totalTransactions) : "0",
					className: "text-center",
				},
				{
					header: "Paid",
					cell: (item) =>
						hasBatchDetail(item) ? String(item.totalPaidTransactions) : "0",
					className: "text-center",
				},
				{
					header: "Status",
					cell: (item) =>
						hasBatchDetail(item) && item.batchActive ? (
							<span className="text-emerald-600">Aktif</span>
						) : (
							<span className="text-gray-400">Nonaktif</span>
						),
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => {
						const hasTransactions =
							hasBatchDetail(item) && item.totalTransactions > 0;
						const isActive = hasBatchDetail(item) && item.batchActive;
						const batchPremiumClassId = hasBatchDetail(item)
							? item.batchPremiumClassId
							: null;
						return (
							<div className="flex items-center justify-end gap-2">
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button size="icon" variant="outline">
											<MoreHorizontal className="h-4 w-4" />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end" className="w-44">
										<DropdownMenuItem asChild disabled={!batchPremiumClassId}>
											<Link
												to={
													"/courses/$classId/batch/$batchPremiumClassId/transactions" as never
												}
												params={
													{
														classId,
														batchPremiumClassId: batchPremiumClassId ?? "",
													} as never
												}
												className="flex items-center gap-2"
											>
												<ChartLine className="h-4 w-4" />
												Detail Transaksi
											</Link>
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onToggleActive(item)}
									disabled={isActive}
								>
									{isActive ? "Aktif" : "Set Aktif"}
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onEdit(item)}
								>
									Edit
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onAddTransaction(item)}
									disabled={!batchPremiumClassId}
								>
									Tambah Transaksi
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => onDelete(item)}
									disabled={hasTransactions}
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
				const batchName = hasBatchDetail(item) ? (item.batchName ?? "-") : "-";
				const date = hasBatchDetail(item) ? (item.date ?? "-") : "-";
				const totalTransactions = hasBatchDetail(item)
					? item.totalTransactions
					: 0;
				const totalPaidTransactions = hasBatchDetail(item)
					? item.totalPaidTransactions
					: 0;
				const isActive = hasBatchDetail(item) ? item.batchActive : false;
				const batchPremiumClassId = hasBatchDetail(item)
					? item.batchPremiumClassId
					: null;
				return (
					<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
						<div>
							<p className="text-base font-semibold text-gray-900">
								{batchName}
							</p>
							<p className="text-sm text-gray-500">{date}</p>
						</div>
						<div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
							<div>Transaksi: {totalTransactions}</div>
							<div>Paid: {totalPaidTransactions}</div>
						</div>
						<div className="text-sm text-gray-600">
							Status: {isActive ? "Aktif" : "Nonaktif"}
						</div>
						<div className="flex items-center gap-2">
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button size="sm" variant="outline">
										Detail
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-44">
									<DropdownMenuItem asChild disabled={!batchPremiumClassId}>
										<Link
											to={
												"/courses/$classId/batch/$batchPremiumClassId/transactions" as never
											}
											params={
												{
													classId,
													batchPremiumClassId: batchPremiumClassId ?? "",
												} as never
											}
											className="flex items-center gap-2"
										>
											<ChartLine className="h-4 w-4" />
											Detail Transaksi
										</Link>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onToggleActive(item)}
								disabled={isActive}
							>
								{isActive ? "Aktif" : "Set Aktif"}
							</Button>
							<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
								Edit
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onAddTransaction(item)}
								disabled={!batchPremiumClassId}
							>
								Tambah Transaksi
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onDelete(item)}
								disabled={totalTransactions > 0}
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
