import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
	useChapters,
	useLesson,
	usePremiumClass,
} from "@/features/course/api/queries";
import { IsWatchedButton } from "@/features/course/components/detail/IsWatchedButton";
import { SidebarLesson } from "@/features/course/components/detail/SidebarLesson";
import { VideoPlayer } from "@/features/course/components/detail/VideoPlayer";
import "@/styles/course-layout.css";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute(
	"/(dashboard)/_layout/practicum-class/$slug/$chapterSlug/$lessonSlug",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug, chapterSlug, lessonSlug } = Route.useParams();

	// Fetch data
	const { data: lesson, isLoading: isLessonLoading } = useLesson(lessonSlug);
	const { data: chapters, isLoading: isChaptersLoading } = useChapters(slug);
	const { data: premiumClass, isLoading: isClassLoading } =
		usePremiumClass(slug);

	// Only block full page if structural data (class/chapters) is loading
	const isStructuralLoading = isChaptersLoading || isClassLoading;

	if (isStructuralLoading) {
		return (
			<div className="course-loading">
				<div className="course-spinner" />
			</div>
		);
	}

	if (!chapters || !premiumClass) {
		return (
			<div className="course-not-found">
				<h2 className="course-not-found-title">Materi tidak ditemukan</h2>
				<Link
					to={`/practicum-class/${slug}` as never}
					className="course-not-found-link"
				>
					Kembali ke Detail Kelas
				</Link>
			</div>
		);
	}

	// Navigation Logic
	const activeChapter =
		chapters.find(
			(ch) => (ch.slug || `chapter-${chapters.indexOf(ch)}`) === chapterSlug,
		) || chapters.find((c) => c.slug === chapterSlug);

	// Flatten lessons to find prev/next
	const sortedLessons = activeChapter?.lessons ?? [];
	const currentIndex = sortedLessons.findIndex((l) => l.slug === lessonSlug);
	const currentLesson = sortedLessons[currentIndex];
	const prevLesson = sortedLessons[currentIndex - 1];
	const nextLesson = sortedLessons[currentIndex + 1];

	return (
		<main className="lesson-container">
			{/* Main Content */}
			<section className="lesson-content">
				<div className="lesson-header-wrapper">
					<Link
						to={`/practicum-class/${slug}` as never}
						className="lesson-back-link"
					>
						<ChevronLeft className="w-6 h-6" />
					</Link>
					{isLessonLoading ? (
						<Skeleton className="h-8 w-3/4" />
					) : (
						<h1 className="lesson-title">{lesson?.title}</h1>
					)}
				</div>

				{isLessonLoading ? (
					<div className="video-player-container bg-slate-100 animate-pulse flex items-center justify-center">
						<div className="course-spinner" />
					</div>
				) : (
					<VideoPlayer
						videoId={lesson?.videoUrl ?? ""}
						title={lesson?.title ?? ""}
						className="video-player-container"
					/>
				)}

				{/* Navigation Buttons */}
				<div className="lesson-nav-wrapper">
					{prevLesson ? (
						<Button variant="outline" asChild className="lesson-nav-btn">
							<Link
								to={
									`/practicum-class/${slug}/${chapterSlug}/${prevLesson.slug}` as never
								}
							>
								← Video Sebelumnya
							</Link>
						</Button>
					) : (
						<Button variant="outline" disabled className="lesson-nav-btn">
							← Video Sebelumnya
						</Button>
					)}

					<div className="flex items-center justify-center gap-3 md:gap-4 flex-wrap order-first md:order-none w-full md:w-auto">
						{lesson && currentLesson && (
							<IsWatchedButton
								lessonId={lesson.id}
								isWatched={currentLesson.isWatched ?? false}
							/>
						)}
						{lesson?.filePdf && (
							<a
								href={`${import.meta.env.VITE_S3_URL}/${lesson.filePdf}`}
								target="_blank"
								rel="noopener noreferrer"
								className="w-full md:w-auto"
							>
								<Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">
									Lihat PDF
								</Button>
							</a>
						)}
					</div>

					{nextLesson ? (
						<Button variant="outline" asChild className="lesson-nav-btn">
							<Link
								to={
									`/practicum-class/${slug}/${chapterSlug}/${nextLesson.slug}` as never
								}
							>
								Video Selanjutnya →
							</Link>
						</Button>
					) : (
						<Button variant="outline" disabled className="lesson-nav-btn">
							Video Selanjutnya →
						</Button>
					)}
				</div>
			</section>

			{/* Sidebar */}
			<aside className="lesson-sidebar">
				<SidebarLesson
					chapters={chapters}
					classSlug={slug}
					activeChapterSlug={chapterSlug}
					activeLessonSlug={lessonSlug}
					typeClass="Praktikum"
					className={premiumClass.title}
					classLevel={premiumClass.level ?? undefined}
					basePath="practicum-class"
				/>
			</aside>
		</main>
	);
}
