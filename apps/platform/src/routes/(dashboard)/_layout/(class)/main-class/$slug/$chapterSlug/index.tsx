import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useChapters } from "@/features/course/api/queries";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/main-class/$slug/$chapterSlug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug, chapterSlug } = Route.useParams();
	const { data: chapters, isLoading } = useChapters(slug);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-[50vh]">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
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
				to="/main-class/$slug/$chapterSlug/$lessonSlug"
				params={{ slug, chapterSlug, lessonSlug: firstLesson.slug }}
			/>
		);
	}

	return (
		<div className="p-8 text-center text-gray-500">
			Materi belum tersedia untuk bab ini.
		</div>
	);
}
