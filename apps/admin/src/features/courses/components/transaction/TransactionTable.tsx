import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import type { TransactionAdminItem } from "@/features/courses/api/queries";
import { formatDate } from "@/utils/dates-format";

type TransactionRow = TransactionAdminItem & { rowIndex: number };

type TransactionTableProps = {
	data: TransactionAdminItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onToggleBanned: (item: TransactionAdminItem) => void;
	onManualInstallment: (item: TransactionAdminItem) => void;
};

const formatCurrency = (value?: number | null) => {
	if (!value) return "-";
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(value);
};

const formatInstallmentStatus = (item: TransactionAdminItem) => {
	if (item.isFullyPaid) return "Lunas";
	const paid = item.installmentPaidCount?.toString() ?? "-";
	const total = item.installmentMonths?.toString() ?? "-";
	return `${paid} dari ${total}x`;
};

export function TransactionTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onToggleBanned,
	onManualInstallment,
}: TransactionTableProps) {
	const rows: TransactionRow[] = data.map((item, index) => ({
		...item,
		rowIndex: index + 1,
	}));

	return (
		<DataTable<TransactionRow>
			data={rows}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Tidak ada transaksi tersedia."
			columns={[
				{
					header: "No",
					cell: (item) => `${item.rowIndex}.`,
					className: "text-center w-16",
				},
				{
					header: "Nama",
					cell: (item) =>
						"name" in item ? (item.name ?? "-") : (item.title ?? "-"),
				},
				{
					header: "Status",
					cell: (item) =>
						item.onBanned ? (
							<span className="text-rose-600">Tidak Aktif</span>
						) : (
							<span className="text-emerald-600">Aktif</span>
						),
					className: "text-center",
				},
				{
					header: "Harga",
					cell: (item) => formatCurrency(item.amount),
					className: "text-right",
				},
				{
					header: "Metode Bayar",
					cell: (item) => (item.paymentPlan === "FULL" ? "Full" : "Cicilan"),
					className: "text-center",
				},
				{
					header: "Pembayaran Ke",
					cell: (item) => (
						<span
							className={
								item.isFullyPaid ? "text-emerald-600" : "text-yellow-600"
							}
						>
							{formatInstallmentStatus(item)}
						</span>
					),
					className: "text-center",
				},
				{
					header: "/ Bulan",
					cell: (item) =>
						item.installmentPerMonth
							? formatCurrency(item.installmentPerMonth)
							: "-",
					className: "text-right",
				},
				{
					header: "Jatuh Tempo",
					cell: (item) => {
						if (!item.installmentDueDate) return "-";
						const dueDate = new Date(item.installmentDueDate);
						const isLate = dueDate < new Date();
						return (
							<span className={isLate ? "text-rose-600" : "text-emerald-600"}>
								{formatDate(dueDate)}
							</span>
						);
					},
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => (
						<div className="flex items-center justify-end gap-2">
							<Button
								size="sm"
								variant="outline"
								onClick={() => onToggleBanned(item)}
							>
								{item.onBanned ? "Unbanned" : "Banned"}
							</Button>
							{item.paymentPlan === "INSTALLMENT" && (
								<Button
									size="sm"
									variant="outline"
									onClick={() => onManualInstallment(item)}
									disabled={item.isFullyPaid}
								>
									+ Cicilan
								</Button>
							)}
						</div>
					),
					className: "text-right",
				},
			]}
			mobileRenderer={(item) => (
				<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
					<div>
						<p className="text-base font-semibold text-gray-900">
							{"name" in item ? (item.name ?? "-") : (item.title ?? "-")}
						</p>
						<p className="text-sm text-gray-500">
							{item.paymentPlan === "FULL" ? "Full" : "Cicilan"}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
						<div>Harga: {formatCurrency(item.amount)}</div>
						<div>Status: {item.onBanned ? "Tidak Aktif" : "Aktif"}</div>
						<div>Pembayaran: {formatInstallmentStatus(item)}</div>
						<div>
							Jatuh tempo:{" "}
							{item.installmentDueDate
								? formatDate(item.installmentDueDate)
								: "-"}
						</div>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => onToggleBanned(item)}
						>
							{item.onBanned ? "Unbanned" : "Banned"}
						</Button>
						{item.paymentPlan === "INSTALLMENT" && (
							<Button
								size="sm"
								variant="outline"
								onClick={() => onManualInstallment(item)}
								disabled={item.isFullyPaid}
							>
								+ Cicilan
							</Button>
						)}
					</div>
				</div>
			)}
		/>
	);
}
