import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
	useCreateLesson,
	useDeleteLesson,
	useUpdateLesson,
} from "@/features/courses/api/mutations";
import {
	type LessonListItem,
	useChapter,
	useLessonsByChapterId,
} from "@/features/courses/api/queries";
import { LessonFormDialog } from "@/features/courses/components/lesson/LessonFormDialog";
import { LessonTable } from "@/features/courses/components/lesson/LessonTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/chapter/$chapterId/lesson/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { chapterId, classId } = Route.useParams();
	const [editingLesson, setEditingLesson] = useState<LessonListItem | null>(
		null,
	);

	const { data: chapter } = useChapter(chapterId);
	const {
		data: lessons,
		isLoading,
		isError,
		error,
	} = useLessonsByChapterId(chapterId);

	const createLesson = useCreateLesson(chapterId);
	const updateLesson = useUpdateLesson(chapterId);
	const deleteLesson = useDeleteLesson(chapterId);

	const handleUpdate = (payload: {
		title: string;
		videoUrl: string;
		time: number;
		index: number;
		filePdf?: File | null;
	}) => {
		if (!editingLesson) return;
		updateLesson.mutate(
			{
				id: editingLesson.id,
				title: payload.title,
				videoUrl: payload.videoUrl,
				time: payload.time,
				index: payload.index,
				filePdf: payload.filePdf,
			},
			{
				onSuccess: () => setEditingLesson(null),
			},
		);
	};

	const handleDelete = (item: LessonListItem) => {
		const confirmed = window.confirm(
			`Hapus pelajaran "${item.title}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteLesson.mutate(item.id);
	};

	const chapterTitle = chapter?.title ?? "Pelajaran";

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">{chapterTitle}</h1>
				<p className="text-sm text-gray-500">
					Kelola pelajaran untuk chapter ini.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					type="button"
					onClick={() => createLesson.mutate()}
					disabled={createLesson.isPending}
				>
					{createLesson.isPending ? "Membuat..." : "Tambah Pelajaran"}
				</Button>
				<Button variant="outline" asChild>
					<Link to="/courses/$classId/chapter" params={{ classId }}>
						Kembali
					</Link>
				</Button>
			</div>

			<LessonTable
				data={lessons ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onEdit={(item) => setEditingLesson(item)}
				onDelete={handleDelete}
			/>

			<LessonFormDialog
				open={Boolean(editingLesson)}
				onOpenChange={(value) => {
					if (!value) setEditingLesson(null);
				}}
				initialData={editingLesson}
				onSubmit={handleUpdate}
				isSubmitting={updateLesson.isPending}
			/>
		</div>
	);
}
