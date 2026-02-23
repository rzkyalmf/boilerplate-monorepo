import { Link } from "@tanstack/react-router";
import { CircleCheck, User } from "lucide-react";
import { useCallback, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { formatDate } from "@/lib/dates-format";

import {
	type HistoryAnalysisData,
	useGetHistoryAnalysis,
} from "../api/queries";

export const HistoryTable = () => {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState("");
	const [methodFilter, setMethodFilter] = useState<string>("SOAL");
	const displayLimit = 10;
	const fetchLimit = 11;

	// Use combined filter string for method if needed, or pass separately if API supports
	const { data, isLoading, isError } = useGetHistoryAnalysis(
		page,
		fetchLimit,
		methodFilter,
		search,
	);

	// Assuming data is the array of results
	const rawResults = data || [];
	const hasNextPage = rawResults.length > displayLimit;
	const results = rawResults.slice(0, displayLimit);

	const columns = [
		{
			header: "Pasien",
			cell: (item: HistoryAnalysisData) => (
				<div className="flex items-center gap-3">
					<div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
						<User className="h-4 w-4" />
					</div>
					<div>
						<p className="font-medium text-gray-900">{item.form.name}</p>
						<div className="flex items-center gap-1.5 text-xs text-gray-500">
							<span className="font-mono bg-gray-50 px-1 rounded">
								#{item.slug}
							</span>
							<span>•</span>
							<span>{item.form.age} Tahun</span>
							<span>•</span>
							<span>
								{item.form.gender === "MALE" ? "Laki-laki" : "Perempuan"}
							</span>
						</div>
					</div>
				</div>
			),
		},
		{
			header: "Metode",
			cell: (item: HistoryAnalysisData) => (
				<Badge variant="secondary" className="font-normal">
					{item.method}
				</Badge>
			),
		},
		{
			header: "Tanggal",
			cell: (item: HistoryAnalysisData) => (
				<span className="text-gray-600">{formatDate(item.createdAt)}</span>
			),
		},
		{
			header: "Catatan Mentor",
			cell: (item: HistoryAnalysisData) =>
				item.hasMentorNote ? (
					<div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-100/50 px-2.5 py-1 rounded-full">
						<CircleCheck className="h-3.5 w-3.5" />
						Ada Catatan
					</div>
				) : (
					<span className="text-xs text-gray-400 italic">Belum ada</span>
				),
		},
		{
			header: "Aksi",
			className: "text-center",
			cell: (item: HistoryAnalysisData) => (
				<Button size="sm" variant="outline" className="h-8" asChild>
					<Link to="/history/$slug" params={{ slug: item.slug }}>
						Detail
					</Link>
				</Button>
			),
		},
	];

	const mobileRenderer = (item: HistoryAnalysisData) => (
		<div
			className={`p-4 rounded-xl border drop-shadow-sm bg-white space-y-3 ${
				item.hasMentorNote ? "border-emerald-200 bg-emerald-50/30" : ""
			}`}
		>
			<div className="flex justify-between items-start">
				<div className="space-y-1">
					<div>
						<h4 className="font-semibold text-gray-900">{item.form.name}</h4>
						<div className="flex items-center gap-1.5 text-xs text-gray-500">
							<span className="font-mono bg-gray-50 px-1 rounded">
								#{item.slug}
							</span>
							<span>•</span>
							<span>{item.form.age} Th</span>
							<span>•</span>
							<span>
								{item.form.gender === "MALE" ? "Laki-laki" : "Perempuan"}
							</span>
						</div>
					</div>
				</div>
			</div>

			<div className="flex items-center gap-2 text-xs text-gray-500">
				<span>{formatDate(item.createdAt)}</span>
			</div>

			{item.hasMentorNote && (
				<div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium bg-emerald-100/50 p-2 rounded-lg">
					<CircleCheck className="h-3.5 w-3.5" />
					<span>Sudah ada catatan mentor</span>
				</div>
			)}

			<div className="pt-2 flex gap-2">
				<Button
					size="sm"
					variant="outline"
					className="w-full text-xs h-8"
					asChild
				>
					<Link to="/history/$slug" params={{ slug: item.slug }}>
						Lihat Detail
					</Link>
				</Button>
			</div>
		</div>
	);

	const handleSearch = useCallback((value: string) => {
		setSearch(value);
		setPage(1);
	}, []);

	const toggleMizajFilter = () => {
		setMethodFilter((prev) => (prev === "SOAL" ? "" : "SOAL"));
		setPage(1);
	};

	const toggleTensiFilter = () => {
		setMethodFilter((prev) => (prev === "TENSI" ? "" : "TENSI"));
		setPage(1);
	};

	return (
		<DataTable
			data={results}
			columns={columns}
			mobileRenderer={mobileRenderer}
			isLoading={isLoading}
			isError={isError}
			errorMessage="Gagal memuat riwayat analisis."
			emptyMessage="Belum ada riwayat analisis."
			page={page}
			// Note: Total pages is not returned by the combined API endpoint yet.
			// We can only enable next button if we received more items than the display limit.
			totalPages={hasNextPage ? page + 1 : page}
			onPageChange={setPage}
			onSearch={handleSearch}
			searchPlaceholder="Cari nama pasien atau ID..."
			filters={
				<div className="flex gap-2">
					<Button
						variant={methodFilter === "SOAL" ? "default" : "outline"}
						size="sm"
						onClick={toggleMizajFilter}
						className="rounded-full"
					>
						SOAL
					</Button>
					<Button
						variant={methodFilter === "TENSI" ? "default" : "outline"}
						size="sm"
						onClick={toggleTensiFilter}
						className="rounded-full"
					>
						TENSI
					</Button>
				</div>
			}
		/>
	);
};
