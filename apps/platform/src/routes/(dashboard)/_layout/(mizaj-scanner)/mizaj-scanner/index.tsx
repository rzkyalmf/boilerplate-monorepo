import { VideoPlayer } from "@ithbi/ui/video-player";
import { createFileRoute } from "@tanstack/react-router";
import { useContentLink } from "@/features/content/api/queries";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/mizaj-scanner/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { data: guideVideo } = useContentLink("MIZAJ_SCANNER_GUIDE_VIDEO");
	const guideVideoUrl = guideVideo?.url;

	return (
		<main className="min-h-full flex flex-col items-center p-6 bg-white space-y-10">
			<section className="text-center flex items-center flex-col justify-center mx-auto gap-3 max-w-2xl">
				<h2 className="text-2xl font-semibold">Panduan Mizaj Scanner</h2>
				<p className="text-gray-600 text-lg">
					Tonton video panduan singkat sebelum memulai analisis mizaj.
				</p>
			</section>

			<section className="w-full max-w-4xl">
				<VideoPlayer
					videoUrl={guideVideoUrl ?? ""}
					title="Panduan Mizaj Scanner"
				/>
			</section>
		</main>
	);
}
