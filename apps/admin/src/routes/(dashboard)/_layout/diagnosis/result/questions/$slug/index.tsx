import { createFileRoute } from "@tanstack/react-router";
import { useDiagnosisResultDetail } from "@/features/diagnosis/api/queries";
import { DiagnosisResultDetail } from "@/features/diagnosis/DiagnosisResultDetail";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/result/questions/$slug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams() as { slug: string };
	const { data, isLoading } = useDiagnosisResultDetail(slug);

	return (
		<DiagnosisResultDetail
			result={data}
			isLoading={isLoading}
			backHref="/diagnosis/result/questions"
			editHref={`/diagnosis/result/questions/${slug}/edit`}
		/>
	);
}
