import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import { createFileRoute, Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { useMemo, useState } from "react";
import {
	type TensiResultItem,
	useTensiResultsAdmin,
} from "@/features/diagnosis/api/queries";
import { formatDate } from "@/utils/dates-format";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/result/tekanan-darah/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState("");
	const pageSize = 10;

	const { data, isLoading, isError, error } = useTensiResultsAdmin();
	const filtered = useMemo(() => {
		const list = data ?? [];
		const query = search.trim().toLowerCase();
		if (!query) return list;
		return list.filter(
			(item) =>
				item.form?.name?.toLowerCase().includes(query) ||
				item.slug?.toLowerCase().includes(query),
		);
	}, [data, search]);

	const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const results = filtered
		.slice((page - 1) * pageSize, page * pageSize)
		.map((item) => ({ ...item, id: item.slug }));

	type Row = TensiResultItem & { id: string };

	const columns = [
		{
			header: "Pasien",
			cell: (item: Row) => (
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
						<p className="text-xs text-gray-500 mt-1">
							Pembimbing: {item.form.mentor ?? "-"}
						</p>
					</div>
				</div>
			),
		},
		{
			header: "Pembimbing",
			cell: (item: Row) => (
				<span className="text-sm text-gray-600">{item.form.mentor ?? "-"}</span>
			),
		},
		{
			header: "Formula",
			cell: (item: Row) => (
				<Badge variant="outline">{item.formula?.name ?? "-"}</Badge>
			),
			className: "text-center",
		},
		{
			header: "Tanggal",
			cell: (item: Row) => (
				<span className="text-gray-600">{formatDate(item.createdAt)}</span>
			),
		},
		{
			header: "Aksi",
			className: "text-center",
			cell: (item: Row) => (
				<Button size="sm" variant="outline" className="h-8" asChild>
					<Link to={`/diagnosis/result/tekanan-darah/${item.slug}` as never}>
						Detail
					</Link>
				</Button>
			),
		},
	];

	const mobileRenderer = (item: Row) => (
		<div className="p-4 rounded-xl border drop-shadow-sm bg-white space-y-3">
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
						<p className="text-xs text-gray-500 mt-1">
							Pembimbing: {item.form.mentor ?? "-"}
						</p>
					</div>
				</div>
			</div>

			<div className="flex items-center gap-2 text-xs text-gray-500">
				<Badge variant="outline" className="text-xs">
					{item.formula?.name ?? "-"}
				</Badge>
				<span>{formatDate(item.createdAt)}</span>
			</div>

			<div className="pt-2 flex gap-2">
				<Button
					size="sm"
					variant="outline"
					className="w-full text-xs h-8"
					asChild
				>
					<Link to={`/diagnosis/result/tekanan-darah/${item.slug}` as never}>
						Lihat Detail
					</Link>
				</Button>
			</div>
		</div>
	);

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Hasil Tensi</h1>
				<p className="text-sm text-gray-500">
					Riwayat diagnosis berbasis tensi.
				</p>
			</header>

			<div className="flex items-center justify-between">
				<Button variant="outline" asChild>
					<Link to={"/diagnosis/result" as never}>Kembali</Link>
				</Button>
			</div>

			<DataTable
				data={results}
				columns={columns}
				mobileRenderer={mobileRenderer}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat hasil tensi."
				}
				emptyMessage="Belum ada hasil tensi."
				page={page}
				totalPages={totalPages}
				onPageChange={setPage}
				onSearch={(value) => {
					if (value === search) return;
					setSearch(value);
					setPage(1);
				}}
				searchPlaceholder="Cari nama pasien atau ID..."
			/>
		</div>
	);
}
