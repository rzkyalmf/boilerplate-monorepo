import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@ithbi/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import {
	BookOpen,
	KeyRound,
	Layers3,
	MessageCircle,
	MoreHorizontal,
} from "lucide-react";
import type { ReactNode } from "react";
import type { PremiumClassListItem } from "@/features/courses/api/queries";

type CourseTableProps = {
	data: PremiumClassListItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onSearch?: (query: string) => void;
	filters?: ReactNode;
	onEdit: (item: PremiumClassListItem) => void;
	onDelete: (item: PremiumClassListItem) => void;
};

const formatCurrency = (value?: number | null) => {
	if (!value) return "-";
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(value);
};

export function CourseTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onSearch,
	filters,
	onEdit,
	onDelete,
}: CourseTableProps) {
	return (
		<DataTable
			data={data}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada kelas."
			onSearch={onSearch}
			searchPlaceholder="Cari kelas..."
			filters={filters}
			columns={[
				{
					header: "Nama Kelas",
					cell: (item) => (
						<div className="space-y-1">
							<p className="font-semibold text-gray-900">{item.title}</p>
							<div className="flex items-center gap-2 text-xs text-gray-500">
								<Badge variant="outline">{item.typeClass}</Badge>
								<span>{item.level ?? "-"}</span>
							</div>
						</div>
					),
				},
				{
					header: "Harga",
					cell: (item) => formatCurrency(item.price),
					className: "text-right",
				},
				{
					header: "Cicilan",
					cell: (item) =>
						item.isInstallmentAvailable ? (
							<span className="text-emerald-600">Aktif</span>
						) : (
							<span className="text-gray-400">Tidak</span>
						),
					className: "text-center",
				},
				{
					header: "Total",
					cell: (item) => formatCurrency(item.installmentTotal),
					className: "text-right",
				},
				{
					header: "Bulan",
					cell: (item) =>
						item.installmentMonths ? `${item.installmentMonths} bln` : "-",
					className: "text-center",
				},
				{
					header: "Batch",
					cell: (item) => String(item.totalBatch ?? 0),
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
								<DropdownMenuContent align="end" className="w-44">
									<DropdownMenuItem asChild>
										<Link
											to="/courses/$classId/chapter"
											params={{ classId: item.id }}
											className="flex items-center gap-2"
										>
											<BookOpen className="h-4 w-4" />
											Chapter
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link
											to="/courses/$classId/batch"
											params={{ classId: item.id }}
											className="flex items-center gap-2"
										>
											<Layers3 className="h-4 w-4" />
											Batch
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link
											to="/courses/$classId/discussion"
											params={{ classId: item.id }}
											className="flex items-center gap-2"
										>
											<MessageCircle className="h-4 w-4" />
											Diskusi
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link
											to="/courses/$classId/access"
											params={{ classId: item.id }}
											className="flex items-center gap-2"
										>
											<KeyRound className="h-4 w-4" />
											Akses
										</Link>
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
								disabled={Boolean(item.totalBatch && item.totalBatch > 0)}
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
							{item.typeClass} • {item.level ?? "-"}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
						<div>Harga: {formatCurrency(item.price)}</div>
						<div>Batch: {String(item.totalBatch ?? 0)}</div>
						<div>
							Cicilan: {item.isInstallmentAvailable ? "Aktif" : "Tidak"}
						</div>
						<div>
							Durasi:{" "}
							{item.installmentMonths ? `${item.installmentMonths} bln` : "-"}
						</div>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button size="sm" variant="outline">
									Kelola
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-44">
								<DropdownMenuItem asChild>
									<Link
										to="/courses/$classId/chapter"
										params={{ classId: item.id }}
										className="flex items-center gap-2"
									>
										<BookOpen className="h-4 w-4" />
										Chapter
									</Link>
								</DropdownMenuItem>
								<DropdownMenuItem asChild>
									<Link
										to="/courses/$classId/batch"
										params={{ classId: item.id }}
										className="flex items-center gap-2"
									>
										<Layers3 className="h-4 w-4" />
										Batch
									</Link>
								</DropdownMenuItem>
								<DropdownMenuItem asChild>
									<Link
										to="/courses/$classId/discussion"
										params={{ classId: item.id }}
										className="flex items-center gap-2"
									>
										<MessageCircle className="h-4 w-4" />
										Diskusi
									</Link>
								</DropdownMenuItem>
								<DropdownMenuItem asChild>
									<Link
										to="/courses/$classId/access"
										params={{ classId: item.id }}
										className="flex items-center gap-2"
									>
										<KeyRound className="h-4 w-4" />
										Akses
									</Link>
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
							disabled={Boolean(item.totalBatch && item.totalBatch > 0)}
						>
							Hapus
						</Button>
					</div>
				</div>
			)}
		/>
	);
}
