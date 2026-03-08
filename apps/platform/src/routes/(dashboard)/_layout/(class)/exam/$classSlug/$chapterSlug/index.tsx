import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import {
	useChapters,
	useExamByChapterSlug,
	useExamSubmission,
	usePremiumClass,
} from "@/features/course/api/queries";
import { ExamDetailCard } from "@/features/course/components/exam/ExamDetailCard";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/exam/$classSlug/$chapterSlug/",
)({
	component: RouteComponent,
});

function resolveBasePath(typeClass?: string) {
	if (typeClass === "Praktikum") return "practicum-class";
	if (typeClass === "Tambahan") return "additional-class";
	return "main-class";
}

function RouteComponent() {
	const { classSlug, chapterSlug } = Route.useParams();
	const { data: exam, isLoading: isExamLoading } =
		useExamByChapterSlug(chapterSlug);
	const { data: premiumClass, isLoading: isClassLoading } =
		usePremiumClass(classSlug);
	const { data: chapters, isLoading: isChaptersLoading } =
		useChapters(classSlug);
	const examId = exam?.id ?? "";
	const { data: submission, isLoading: isSubmissionLoading } =
		useExamSubmission(examId);

	const isLoading =
		isExamLoading || isClassLoading || isChaptersLoading || isSubmissionLoading;
	const basePath = resolveBasePath(premiumClass?.typeClass);
	const currentChapter = chapters?.find(
		(chapter) => chapter.slug === chapterSlug,
	);
	const firstLessonSlug = currentChapter?.lessons?.[0]?.slug;
	const backTo = firstLessonSlug
		? `/${basePath}/${classSlug}/${chapterSlug}/${firstLessonSlug}`
		: `/${basePath}/${classSlug}`;

	return (
		<main className="course-container">
			<section className="course-header">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="course-title">Ujian</h2>
						<p className="course-subtitle">
							Kerjakan ujian setelah menyelesaikan seluruh materi.
						</p>
					</div>
					<Button variant="outline" asChild>
						<Link to={backTo as never}>Kembali ke Materi</Link>
					</Button>
				</div>
			</section>

			{isLoading ? (
				<div className="flex justify-center py-12">
					<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
				</div>
			) : exam ? (
				<div className="flex justify-center">
					<ExamDetailCard
						exam={exam}
						classSlug={classSlug}
						submission={submission ?? null}
					/>
				</div>
			) : (
				<div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
					Ujian belum tersedia untuk chapter ini.
				</div>
			)}
		</main>
	);
}
