import { createFileRoute } from "@tanstack/react-router";
import { DiagnosisResultEdit } from "@/features/diagnosis/DiagnosisResultEdit";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/result/questions/$slug/edit/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams() as { slug: string };

	return (
		<DiagnosisResultEdit
			slug={slug}
			backHref={`/diagnosis/result/questions/${slug}`}
		/>
	);
}
