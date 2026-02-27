import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { formatDate } from "@/lib/dates-format";

import {
	type FreeMizajCodeData,
	useGetFreeMizajCodes,
} from "../../api/queries";
import { CopyCodeButton } from "./CopyCodeButton";
import { ToggleCodeButton } from "./ToggleCodeButton";

export const CodesTable = () => {
	const [page, setPage] = useState(1);
	const limit = 10;
	const { data, isLoading, isError } = useGetFreeMizajCodes(page, limit);

	const codes = data?.data || [];
	const meta = data?.meta;

	const columns = [
		{
			header: "No",
			cell: (_: FreeMizajCodeData, index: number) => (
				<span className="text-gray-600">{(page - 1) * limit + index + 1}</span>
			),
			className: "w-[50px] text-center",
		},
		{
			header: "Kode",
			cell: (item: FreeMizajCodeData) => (
				<div className="inline-flex items-center justify-center gap-2 font-semibold">
					<span>{item.code}</span>
					<CopyCodeButton code={item.code} />
				</div>
			),
		},
		{
			header: "Points",
			cell: (item: FreeMizajCodeData) =>
				item.points === 0 ? (
					<span className="text-red-500 font-medium">Kuota Habis</span>
				) : (
					<span className="text-gray-700">{item.points}</span>
				),
		},
		{
			header: "Status",
			cell: (item: FreeMizajCodeData) => (
				<Badge
					variant={item.isActive ? "default" : "destructive"}
					className={
						item.isActive
							? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100/80 border-0"
							: "bg-red-100 text-red-700 hover:bg-red-100/80 border-0"
					}
				>
					{item.isActive ? "Aktif" : "Nonaktif"}
				</Badge>
			),
		},
		{
			header: "Dibuat",
			cell: (item: FreeMizajCodeData) => (
				<span className="text-gray-600">{formatDate(item.createdAt)}</span>
			),
		},
		{
			header: "Action",
			cell: (item: FreeMizajCodeData) => (
				<div className="flex justify-center gap-2">
					<ToggleCodeButton code={item.code} isActive={item.isActive} />
					<Button size="sm" variant="outline" asChild className="h-8">
						<Link to="/access-code/$code" params={{ code: item.code }}>
							Lihat Transaksi
						</Link>
					</Button>
				</div>
			),
		},
	];

	return (
		<DataTable
			data={codes}
			columns={columns}
			isLoading={isLoading}
			isError={isError}
			errorMessage="Gagal memuat data kode akses."
			emptyMessage="Belum ada kode."
			page={page}
			totalPages={meta?.totalPages || 1}
			onPageChange={setPage}
		/>
	);
};
