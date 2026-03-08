import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import {
	useCreateChapter,
	useDeleteChapter,
	useUpdateChapter,
} from "@/features/courses/api/mutations";
import {
	type ChapterListItem,
	useChaptersByClassId,
	usePremiumClass,
} from "@/features/courses/api/queries";
import { ChapterFormDialog } from "@/features/courses/components/chapter/ChapterFormDialog";
import { ChapterTable } from "@/features/courses/components/chapter/ChapterTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/chapter/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId } = Route.useParams();
	const [editingChapter, setEditingChapter] = useState<ChapterListItem | null>(
		null,
	);

	const { data: premiumClass } = usePremiumClass(classId);
	const {
		data: chapters,
		isLoading,
		isError,
		error,
	} = useChaptersByClassId(classId);
	const createChapter = useCreateChapter(classId);
	const updateChapter = useUpdateChapter(classId);
	const deleteChapter = useDeleteChapter(classId);

	const classTitle = premiumClass
		? premiumClass.level
			? `${premiumClass.title} - ${premiumClass.level}`
			: premiumClass.title
		: "Chapter Kelas";

	const handleUpdate = (payload: { title: string; index: number }) => {
		if (!editingChapter) return;
		updateChapter.mutate(
			{
				id: editingChapter.id,
				title: payload.title,
				index: payload.index,
			},
			{
				onSuccess: () => setEditingChapter(null),
			},
		);
	};

	const handleDelete = (item: ChapterListItem) => {
		const totalLessons = "totalLessons" in item ? item.totalLessons : 0;
		if (totalLessons > 0) {
			toast.error("Chapter memiliki pelajaran");
			return;
		}
		const confirmed = window.confirm(
			`Hapus chapter "${item.title}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteChapter.mutate(item.id);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">{classTitle}</h1>
				<p className="text-sm text-gray-500">Kelola chapter untuk kelas ini.</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					type="button"
					onClick={() => createChapter.mutate()}
					disabled={createChapter.isPending}
				>
					{createChapter.isPending ? "Membuat..." : "Tambah Chapter"}
				</Button>
				<Button variant="outline" asChild>
					<Link to="/courses">Kembali</Link>
				</Button>
			</div>

			<ChapterTable
				data={chapters ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				classId={classId}
				onEdit={(item) => setEditingChapter(item)}
				onDelete={handleDelete}
			/>

			<ChapterFormDialog
				open={Boolean(editingChapter)}
				onOpenChange={(value) => {
					if (!value) setEditingChapter(null);
				}}
				initialData={editingChapter}
				onSubmit={handleUpdate}
				isSubmitting={updateChapter.isPending}
			/>
		</div>
	);
}
