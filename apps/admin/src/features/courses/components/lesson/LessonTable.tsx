import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import type { LessonListItem } from "@/features/courses/api/queries";

type LessonTableProps = {
	data: LessonListItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onEdit: (item: LessonListItem) => void;
	onDelete: (item: LessonListItem) => void;
};

const resolveAssetHref = (path?: string | null) => {
	if (!path) return "";
	if (path.startsWith("http")) return path;
	const base = import.meta.env.VITE_S3_URL;
	return base ? `${base}/${path}` : path;
};

export function LessonTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onEdit,
	onDelete,
}: LessonTableProps) {
	return (
		<DataTable
			data={data}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada pelajaran."
			columns={[
				{
					header: "No",
					cell: (item) => `${item.index}.`,
					className: "text-center w-20",
				},
				{
					header: "Nama Pelajaran",
					cell: (item) => item.title,
				},
				{
					header: "Video URL",
					cell: (item) => item.videoUrl,
				},
				{
					header: "File PDF",
					cell: (item) => {
						const href = resolveAssetHref(item.filePdf);
						return href ? (
							<a
								href={href}
								target="_blank"
								rel="noreferrer"
								className="text-emerald-600 hover:underline"
							>
								Lihat File
							</a>
						) : (
							<span className="text-gray-400">Tidak ada file</span>
						);
					},
				},
				{
					header: "Durasi",
					cell: (item) => `${item.time} Menit`,
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => (
						<div className="flex items-center justify-end gap-2">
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
			mobileRenderer={(item) => {
				const href = resolveAssetHref(item.filePdf);
				return (
					<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
						<div>
							<p className="text-base font-semibold text-gray-900">
								{item.title}
							</p>
							<p className="text-sm text-gray-500">{item.videoUrl}</p>
						</div>
						<div className="text-sm text-gray-600">
							Durasi: {item.time} menit
						</div>
						<div className="text-sm">
							{href ? (
								<a
									href={href}
									target="_blank"
									rel="noreferrer"
									className="text-emerald-600 hover:underline"
								>
									Lihat File
								</a>
							) : (
								<span className="text-gray-400">Tidak ada file</span>
							)}
						</div>
						<div className="flex items-center gap-2">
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
					</div>
				);
			}}
		/>
	);
}
