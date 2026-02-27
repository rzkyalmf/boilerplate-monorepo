import { createFileRoute } from "@tanstack/react-router";
import { DiagnosisEdit } from "@/features/mizaj-scanner/components/DiagnosisEdit";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/history/$slug/edit",
)({
	component: DiagnosisEditPage,
});

function DiagnosisEditPage() {
	const { slug } = Route.useParams();
	return <DiagnosisEdit slug={slug} />;
}
