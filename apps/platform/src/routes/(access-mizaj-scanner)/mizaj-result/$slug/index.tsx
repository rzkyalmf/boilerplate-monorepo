import { Skeleton } from "@ithbi/ui/skeleton";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { useGetDiagnosisResult } from "@/features/free-mizaj/api/queries";
import { ResultContent } from "@/features/hasil-diagnosa-mizaj/components/ResultContent";

export const Route = createFileRoute(
	"/(access-mizaj-scanner)/mizaj-result/$slug/",
)({
	component: ResultPage,
});

function ResultPage() {
	const { slug } = Route.useParams();
	const { data, isLoading, isError } = useGetDiagnosisResult(slug);

	const ResultSkeleton = () => (
		<div className="max-w-3xl mx-auto space-y-6 py-10">
			<Skeleton className="h-10 w-1/2" />
			<Skeleton className="h-24 w-full rounded-xl" />
			<Skeleton className="h-24 w-full rounded-xl" />
			<Skeleton className="h-24 w-full rounded-xl" />
		</div>
	);

	if (isLoading) {
		return <ResultSkeleton />;
	}

	if (isError || !data) {
		return (
			<div className="min-h-[60vh] flex items-center justify-center text-center">
				<div className="space-y-4">
					<AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
					<p className="text-lg font-semibold">Hasil tidak ditemukan</p>
					<p className="text-muted-foreground">
						Silakan periksa kembali kode hasil Anda.
					</p>
				</div>
			</div>
		);
	}

	return <ResultContent result={data} />;
}
