import { LandingBackground } from "@ithbi/ui/landing-background";
import { Skeleton } from "@ithbi/ui/skeleton";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { useGetDiagnosisResult } from "@/features/mizaj-scanner/api/queries";
import { ResultContent } from "@/features/mizaj-scanner/components/hasil-diagnosa-mizaj/ResultContent";

export const Route = createFileRoute("/mizaj-result/$slug/")({
	component: ResultPage,
});

function ResultPage() {
	const { slug } = Route.useParams();
	const { data, isLoading, isError } = useGetDiagnosisResult(slug);

	const PageWrapper = ({
		children,
		className,
	}: {
		children: React.ReactNode;
		className?: string;
	}) => (
		<LandingBackground>
			<div
				className={`relative mx-auto w-full z-10 ${className || "max-w-4xl"}`}
			>
				{children}
			</div>
		</LandingBackground>
	);

	if (isLoading) {
		return (
			<PageWrapper>
				<div className="max-w-3xl mx-auto space-y-6 rounded-3xl border border-emerald-100/80 bg-white/80 p-8 shadow-[0_20px_60px_-40px_rgba(15,118,110,0.4)] backdrop-blur">
					<Skeleton className="h-10 w-1/2 bg-emerald-100/50" />
					<Skeleton className="h-24 w-full rounded-xl bg-emerald-50/50" />
					<Skeleton className="h-24 w-full rounded-xl bg-emerald-50/50" />
					<Skeleton className="h-24 w-full rounded-xl bg-emerald-50/50" />
				</div>
			</PageWrapper>
		);
	}

	if (isError || !data) {
		return (
			<PageWrapper className="max-w-md">
				<div className="rounded-3xl border border-emerald-100/80 bg-white/80 p-10 text-center shadow-[0_20px_60px_-40px_rgba(15,118,110,0.4)] backdrop-blur">
					<div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
						<AlertCircle className="w-8 h-8 text-red-500" />
					</div>
					<h3 className="text-xl font-bold text-gray-900 mb-2">
						Hasil tidak ditemukan
					</h3>
					<p className="text-gray-600">
						Silakan periksa kembali kode hasil Anda.
					</p>
				</div>
			</PageWrapper>
		);
	}

	return (
		<PageWrapper className="max-w-5xl">
			<ResultContent result={data} />
		</PageWrapper>
	);
}
