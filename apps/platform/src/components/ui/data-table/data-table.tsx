import {
	ChevronLeft,
	ChevronRight,
	Loader2,
	Search,
	Table as TableIcon,
} from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DataTableProps<T> {
	data: T[];
	columns: {
		header: string;
		accessorKey?: keyof T;
		cell?: (item: T, index: number) => React.ReactNode;
		className?: string;
	}[];
	mobileRenderer?: (item: T, index: number) => React.ReactNode;
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	emptyMessage?: string;
	page?: number;
	totalPages?: number;
	onPageChange?: (page: number) => void;
	onSearch?: (query: string) => void;
	searchPlaceholder?: string;
	filters?: React.ReactNode;
}

export function DataTable<T extends { id?: string | number }>({
	data,
	columns,
	mobileRenderer,
	isLoading,
	isError,
	errorMessage = "Gagal memuat data.",
	emptyMessage = "Tidak ada data.",
	page = 1,
	totalPages = 1,
	onPageChange,
	onSearch,
	searchPlaceholder = "Cari...",
	filters,
}: DataTableProps<T>) {
	const [searchQuery, setSearchQuery] = React.useState("");

	// Debounce search
	React.useEffect(() => {
		const timer = setTimeout(() => {
			if (onSearch) {
				onSearch(searchQuery);
			}
		}, 500);

		return () => clearTimeout(timer);
	}, [searchQuery, onSearch]);

	if (isError) {
		return (
			<div className="p-10 text-center text-red-500 bg-red-50 rounded-xl border border-red-100">
				<p>{errorMessage}</p>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			{/* Filters & Search */}
			{(onSearch || filters) && (
				<div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
					{onSearch && (
						<div className="relative w-full md:w-72">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
							<Input
								placeholder={searchPlaceholder}
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="pl-9 bg-gray-50/50 border-gray-200 focus:bg-white transition-colors"
							/>
						</div>
					)}
					{filters && (
						<div className="flex items-center gap-2 w-full md:w-auto">
							{filters}
						</div>
					)}
				</div>
			)}

			{/* Loading State */}
			{isLoading ? (
				<div className="flex flex-col items-center justify-center p-12 text-gray-500 bg-white rounded-xl border border-gray-100 min-h-[300px]">
					<Loader2 className="h-8 w-8 animate-spin text-emerald-500 mb-2" />
					<p className="text-sm">Memuat data...</p>
				</div>
			) : !data || data.length === 0 ? (
				<div className="flex flex-col items-center justify-center p-12 text-gray-500 bg-white rounded-xl border border-gray-100 min-h-[300px]">
					<div className="bg-gray-50 p-4 rounded-full mb-3">
						<TableIcon className="h-8 w-8 text-gray-300" />
					</div>
					<p className="text-sm font-medium text-gray-600">{emptyMessage}</p>
				</div>
			) : (
				<>
					{/* Mobile View */}
					{mobileRenderer && (
						<div className="block md:hidden space-y-4">
							{data.map((item, index) => {
								const key = item.id ? String(item.id) : `mobile-item-${index}`;
								return <div key={key}>{mobileRenderer(item, index)}</div>;
							})}
						</div>
					)}

					{/* Desktop View */}
					<div
						className={cn(
							"hidden md:block overflow-hidden rounded-xl border border-gray-100 shadow-sm bg-white",
							!mobileRenderer && "block",
						)}
					>
						<div className="overflow-x-auto">
							<table className="w-full text-sm text-left">
								<thead className="bg-gray-50/80 text-gray-700 font-semibold border-b border-gray-100">
									<tr>
										{columns.map((col, index) => {
											const key = col.header || `header-${index}`;
											return (
												<th
													key={key}
													className={cn(
														"py-4 px-6 whitespace-nowrap",
														col.className,
													)}
												>
													{col.header}
												</th>
											);
										})}
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-100">
									{data.map((item, rowIndex) => (
										<tr
											key={item.id ? String(item.id) : rowIndex}
											className="hover:bg-gray-50/50 transition-colors"
										>
											{columns.map((col, colIndex) => {
												const key = `${item.id ? String(item.id) : rowIndex}-${col.header || colIndex}`;
												return (
													<td
														key={key}
														className={cn("py-4 px-6", col.className)}
													>
														{col.cell
															? col.cell(item, rowIndex)
															: col.accessorKey
																? (item[col.accessorKey] as React.ReactNode)
																: null}
													</td>
												);
											})}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>

					{/* Pagination */}
					{totalPages > 1 && onPageChange && (
						<div className="flex items-center justify-center gap-4 pt-4">
							<Button
								variant="outline"
								size="sm"
								onClick={() => onPageChange(Math.max(1, page - 1))}
								disabled={page === 1}
								className="h-9 px-4"
							>
								<ChevronLeft className="h-4 w-4 mr-1" />
								Sebelumnya
							</Button>
							<span className="text-sm font-medium text-gray-600 min-w-[5rem] text-center bg-white px-3 py-1.5 rounded-md border border-gray-200 shadow-sm">
								Hal. {page}
							</span>
							<Button
								variant="outline"
								size="sm"
								onClick={() => onPageChange(Math.min(totalPages, page + 1))}
								disabled={page >= totalPages} // Simple disable logic
								className="h-9 px-4"
							>
								Selanjutnya
								<ChevronRight className="h-4 w-4 ml-1" />
							</Button>
						</div>
					)}
				</>
			)}
		</div>
	);
}
