import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@ithbi/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import { BookOpen, FileQuestion, MoreHorizontal } from "lucide-react";
import type { ChapterListItem } from "@/features/courses/api/queries";

type ChapterTableProps = {
	data: ChapterListItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	classId: string;
	onEdit: (item: ChapterListItem) => void;
	onDelete: (item: ChapterListItem) => void;
};

export function ChapterTable({
	data,
	isLoading,
	isError,
	errorMessage,
	classId,
	onEdit,
	onDelete,
}: ChapterTableProps) {
	return (
		<DataTable
			data={data}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada chapter."
			columns={[
				{
					header: "No",
					cell: (item) => `${item.index}.`,
					className: "text-center w-20",
				},
				{
					header: "Bab/Chapter",
					cell: (item) => item.title,
				},
				{
					header: "Total Durasi",
					cell: (item) => {
						const totalDuration =
							"totalDuration" in item ? item.totalDuration : 0;
						return `${totalDuration} Menit`;
					},
					className: "text-center",
				},
				{
					header: "Total Pelajaran",
					cell: (item) => {
						const totalLessons = "totalLessons" in item ? item.totalLessons : 0;
						return String(totalLessons);
					},
					className: "text-center",
				},
				{
					header: "Total Soal",
					cell: (item) => {
						const totalQuestions =
							"totalQuestions" in item ? item.totalQuestions : 0;
						return String(totalQuestions);
					},
					className: "text-center",
				},
				{
					header: "Aksi",
					cell: (item) => {
						const totalLessons = "totalLessons" in item ? item.totalLessons : 0;
						return (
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
												to={
													"/courses/$classId/chapter/$chapterId/lesson" as never
												}
												params={{ classId, chapterId: item.id } as never}
												className="flex items-center gap-2"
											>
												<BookOpen className="h-4 w-4" />
												Pelajaran
											</Link>
										</DropdownMenuItem>
										<DropdownMenuItem asChild>
											<Link
												to={
													"/courses/$classId/chapter/$chapterId/question" as never
												}
												params={{ classId, chapterId: item.id } as never}
												className="flex items-center gap-2"
											>
												<FileQuestion className="h-4 w-4" />
												Soal
											</Link>
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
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
									onClick={() => onDelete(item)}
									disabled={totalLessons > 0}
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
				const totalLessons = "totalLessons" in item ? item.totalLessons : 0;
				return (
					<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
						<div>
							<p className="text-base font-semibold text-gray-900">
								{item.title}
							</p>
							<p className="text-sm text-gray-500">
								{"totalLessons" in item ? item.totalLessons : 0} pelajaran •{" "}
								{"totalQuestions" in item ? item.totalQuestions : 0} soal
							</p>
						</div>
						<div className="text-sm text-gray-600">
							Durasi: {"totalDuration" in item ? item.totalDuration : 0} menit
						</div>
						<div className="flex items-center gap-2">
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button size="sm" variant="outline">
										Kelola
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-44">
									<DropdownMenuItem asChild>
										<Link
											to={
												"/courses/$classId/chapter/$chapterId/lesson" as never
											}
											params={{ classId, chapterId: item.id } as never}
											className="flex items-center gap-2"
										>
											<BookOpen className="h-4 w-4" />
											Pelajaran
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link
											to={
												"/courses/$classId/chapter/$chapterId/question" as never
											}
											params={{ classId, chapterId: item.id } as never}
											className="flex items-center gap-2"
										>
											<FileQuestion className="h-4 w-4" />
											Soal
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
								disabled={totalLessons > 0}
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
