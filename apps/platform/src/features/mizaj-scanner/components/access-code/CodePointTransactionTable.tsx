import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table/data-table";
import { formatDate } from "@/lib/dates-format";
import type { PointTransactionData } from "../../api/queries";

interface PointTransactionTableProps {
	transactions: PointTransactionData[];
	isLoading?: boolean;
	isError?: boolean;
}

export const CodePointTransactionTable = ({
	transactions,
	isLoading,
	isError,
}: PointTransactionTableProps) => {
	const columns = [
		{
			header: "No",
			cell: (_: PointTransactionData, index: number) => (
				<span className="text-gray-600">{index + 1}</span>
			),
			className: "w-[50px] text-center",
		},
		{
			header: "Tanggal",
			cell: (item: PointTransactionData) => (
				<span className="text-gray-600">{formatDate(item.createdAt)} WIB</span>
			),
		},
		{
			header: "Status",
			cell: (item: PointTransactionData) => (
				<Badge
					variant={item.type === "ADD" ? "default" : "secondary"}
					className={
						item.type === "ADD"
							? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100/80 border-0"
							: "bg-orange-100 text-orange-700 hover:bg-orange-100/80 border-0"
					}
				>
					{item.type === "ADD" ? "Top Up" : "Terpakai"}
				</Badge>
			),
		},
		{
			header: "Jumlah Poin",
			cell: (item: PointTransactionData) => (
				<span
					className={`font-medium ${
						item.type === "ADD" ? "text-emerald-600" : "text-red-600"
					}`}
				>
					{item.type === "ADD" ? "+" : "-"}
					{item.amount} Poin
				</span>
			),
		},
		{
			header: "Catatan",
			cell: (item: PointTransactionData) => (
				<span className="text-gray-500 italic">{item.note || "-"}</span>
			),
		},
	];

	return (
		<DataTable
			data={transactions}
			columns={columns}
			isLoading={isLoading}
			isError={isError}
			emptyMessage="Belum ada transaksi poin untuk kode ini"
			searchPlaceholder="Cari transaksi..."
		/>
	);
};
