import { createFileRoute } from "@tanstack/react-router";
import { useGetDiagnosisResult } from "@/features/mizaj-scanner/api/queries";
import { DiagnosisResultDetail } from "@/features/mizaj-scanner/components/DiagnosisResultDetail";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/history/$slug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams();
	const { data: result, isLoading } = useGetDiagnosisResult(slug);

	return (
		<main className="min-h-full flex flex-col items-center justify-center bg-white p-6">
			<div className="space-y-10 w-full max-w-[1400px]">
				{/* Section 2 - Result Display */}
				<section className="w-full">
					<DiagnosisResultDetail result={result} isLoading={isLoading} />
				</section>
			</div>
		</main>
	);
}
