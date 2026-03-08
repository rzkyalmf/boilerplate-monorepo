import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import type { DiseaseItem } from "@/features/diagnosis/api/queries";

type DiseaseTableProps = {
	data: DiseaseItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	page?: number;
	totalPages?: number;
	onPageChange?: (page: number) => void;
	pageSize?: number;
	onSearch?: (query: string) => void;
	searchPlaceholder?: string;
	onEdit: (item: DiseaseItem) => void;
	onDelete: (item: DiseaseItem) => void;
	onFilterFormula: (item: DiseaseItem) => void;
};

export function DiseaseTable({
	data,
	isLoading,
	isError,
	errorMessage,
	page = 1,
	totalPages,
	onPageChange,
	pageSize = 10,
	onSearch,
	searchPlaceholder,
	onEdit,
	onDelete,
	onFilterFormula,
}: DiseaseTableProps) {
	return (
		<DataTable
			data={data}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Tidak ada penyakit terdaftar."
			page={page}
			totalPages={totalPages}
			onPageChange={onPageChange}
			onSearch={onSearch}
			searchPlaceholder={searchPlaceholder}
			columns={[
				{
					header: "No",
					cell: (_, index) => `${(page - 1) * pageSize + index + 1}.`,
					className: "text-center w-16",
				},
				{
					header: "Nama Penyakit",
					cell: (item) => item.name,
				},
				{
					header: "Total Resep",
					cell: (item) => item.totalFormulas ?? 0,
					className: "text-center",
				},
				{
					header: "Total Pasien",
					cell: (item) => item.totalPatients ?? 0,
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => (
						<div className="flex items-center justify-end gap-2">
							<Button
								size="sm"
								variant="outline"
								onClick={() => onFilterFormula(item)}
							>
								Lihat Formula
							</Button>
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
						<p className="text-base font-semibold text-gray-900">{item.name}</p>
						<p className="text-sm text-gray-500">
							Resep: {item.totalFormulas ?? 0} • Pasien:{" "}
							{item.totalPatients ?? 0}
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => onFilterFormula(item)}
						>
							Lihat Formula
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
