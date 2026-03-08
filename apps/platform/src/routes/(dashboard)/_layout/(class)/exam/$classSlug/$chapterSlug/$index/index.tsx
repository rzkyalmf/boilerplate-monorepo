import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import {
	useExamByChapterSlug,
	useExamQuestions,
	useExamSubmission,
} from "@/features/course/api/queries";
import { QuestionCardUser } from "@/features/course/components/exam/QuestionCardUser";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/exam/$classSlug/$chapterSlug/$index/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classSlug, chapterSlug } = Route.useParams();
	const { data: exam, isLoading: isExamLoading } =
		useExamByChapterSlug(chapterSlug);
	const examId = exam?.id ?? "";
	const { data: submission, isLoading: isSubmissionLoading } =
		useExamSubmission(examId);
	const { data: questions, isLoading: isQuestionsLoading } = useExamQuestions(
		examId,
		!!examId && !submission,
	);

	const isLoading = isExamLoading || isSubmissionLoading || isQuestionsLoading;

	return (
		<main className="course-container">
			<section className="course-header">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="course-title">Ujian</h2>
						<p className="course-subtitle">
							Jawab pertanyaan dengan teliti sebelum mengirim jawaban.
						</p>
					</div>
					<Button variant="outline" asChild>
						<Link
							to="/exam/$classSlug/$chapterSlug"
							params={{ classSlug, chapterSlug }}
						>
							Kembali ke Ujian
						</Link>
					</Button>
				</div>
			</section>

			{isLoading ? (
				<div className="flex justify-center py-12">
					<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
				</div>
			) : !exam ? (
				<div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
					Ujian tidak ditemukan.
				</div>
			) : submission ? (
				<div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
					Ujian sudah diselesaikan. Silakan kembali ke halaman ujian.
				</div>
			) : (
				<QuestionCardUser
					questions={questions ?? []}
					examId={examId}
					classSlug={classSlug}
					chapterSlug={chapterSlug}
				/>
			)}
		</main>
	);
}
