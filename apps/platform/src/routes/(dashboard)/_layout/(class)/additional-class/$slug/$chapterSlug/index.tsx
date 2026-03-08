import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useChapters } from "@/features/course/api/queries";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/additional-class/$slug/$chapterSlug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug, chapterSlug } = Route.useParams();
	const { data: chapters, isLoading } = useChapters(slug);

	if (isLoading) {
		return (
			<div className="course-loading">
				<div className="course-spinner" />
			</div>
		);
	}

	const chapter = chapters?.find(
		(c) => (c.slug || `chapter-${chapters.indexOf(c)}`) === chapterSlug,
	);
	const firstLesson = chapter?.lessons[0];

	if (firstLesson) {
		return (
			<Navigate
				to="/additional-class/$slug/$chapterSlug/$lessonSlug"
				params={{ slug, chapterSlug, lessonSlug: firstLesson.slug }}
			/>
		);
	}

	return (
		<div className="course-empty-state">
			<div className="course-empty-title">
				Materi belum tersedia untuk bab ini.
			</div>
		</div>
	);
}
