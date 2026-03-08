import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
	useCreateQuestion,
	useDeleteQuestion,
	useUpdateQuestion,
} from "@/features/courses/api/mutations";
import {
	type QuestionListItem,
	useChapter,
	useQuestionsByExamId,
} from "@/features/courses/api/queries";
import { QuestionCardList } from "@/features/courses/components/question/QuestionCardList";
import { QuestionFormDialog } from "@/features/courses/components/question/QuestionFormDialog";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/chapter/$chapterId/question/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId, chapterId } = Route.useParams();
	const [editingQuestion, setEditingQuestion] =
		useState<QuestionListItem | null>(null);

	const { data: chapter } = useChapter(chapterId);
	const examId = chapter?.examId ?? "";

	const {
		data: questions,
		isLoading,
		isError,
		error,
	} = useQuestionsByExamId(examId);

	const createQuestion = useCreateQuestion(examId);
	const updateQuestion = useUpdateQuestion(examId);
	const deleteQuestion = useDeleteQuestion(examId);

	const questionList = useMemo(() => questions ?? [], [questions]);

	const handleUpdate = (payload: {
		text: string;
		choices: { id: string; text: string; isCorrect: boolean }[];
	}) => {
		if (!editingQuestion) return;
		updateQuestion.mutate(
			{
				id: editingQuestion.id,
				text: payload.text,
				choices: payload.choices,
			},
			{
				onSuccess: () => setEditingQuestion(null),
			},
		);
	};

	const handleDelete = (item: QuestionListItem) => {
		const confirmed = window.confirm(
			`Hapus soal ini? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteQuestion.mutate(item.id);
	};

	const title = chapter?.title ?? "Soal";

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">{title}</h1>
				<p className="text-sm text-gray-500">Kelola soal untuk chapter ini.</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					type="button"
					onClick={() => {
						if (!examId) {
							toast.error("Exam ID tidak ditemukan");
							return;
						}
						createQuestion.mutate();
					}}
					disabled={createQuestion.isPending || !examId}
				>
					{createQuestion.isPending ? "Membuat..." : "Tambah Soal"}
				</Button>
				<Button variant="outline" asChild>
					<Link to="/courses/$classId/chapter" params={{ classId }}>
						Kembali
					</Link>
				</Button>
			</div>

			{questionList.length === 0 && !isLoading ? (
				<div className="rounded-lg border border-gray-100 bg-white p-4 text-sm text-gray-500">
					Tidak ada soal tersedia saat ini.
				</div>
			) : (
				<QuestionCardList
					data={questionList}
					onEdit={(item) => setEditingQuestion(item)}
					onDelete={handleDelete}
				/>
			)}

			{isError && (
				<div className="rounded-lg border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
					{error instanceof Error ? error.message : "Gagal memuat data"}
				</div>
			)}

			<QuestionFormDialog
				open={Boolean(editingQuestion)}
				onOpenChange={(value) => {
					if (!value) setEditingQuestion(null);
				}}
				initialData={editingQuestion}
				onSubmit={handleUpdate}
				isSubmitting={updateQuestion.isPending}
			/>
		</div>
	);
}
