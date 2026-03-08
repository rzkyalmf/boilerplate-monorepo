import { Button } from "@ithbi/ui/button";
import { Skeleton } from "@ithbi/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useMe } from "@/features/auth/api/queries";
import type { DiagnosisResultDetailData } from "@/features/diagnosis/api/queries";
import { MentorNoteCard } from "@/features/diagnosis/mentor-note/mentor-note-card";
import { AnalysisResultCard } from "@/features/diagnosis/result-detail/analysis-result-card";
import { AttachmentsCard } from "@/features/diagnosis/result-detail/attachments-card";
import { ComplaintsCard } from "@/features/diagnosis/result-detail/complaints-card";
import { DiagnosisHeader } from "@/features/diagnosis/result-detail/diagnosis-header";
import { DiseasesCard } from "@/features/diagnosis/result-detail/diseases-card";
import { PatientInfoCard } from "@/features/diagnosis/result-detail/patient-info-card";
import { RecommendationsCard } from "@/features/diagnosis/result-detail/recommendations-card";
import { TreatmentHistoryCard } from "@/features/diagnosis/result-detail/treatment-history-card";

interface DiagnosisResultDetailProps {
	result: DiagnosisResultDetailData | null | undefined;
	isLoading?: boolean;
	backHref: string;
	editHref?: string;
}

export function DiagnosisResultDetail({
	result,
	isLoading = false,
	backHref,
	editHref,
}: DiagnosisResultDetailProps) {
	const { data: userRes } = useMe();
	const mentorName = userRes?.data?.name ?? "Pembimbing";

	if (isLoading) {
		return (
			<div className="space-y-6 w-full max-w-7xl mx-auto">
				<div className="grid gap-6 md:grid-cols-3">
					<Skeleton className="h-96 w-full rounded-xl" />
					<Skeleton className="h-96 w-full rounded-xl" />
					<Skeleton className="h-96 w-full rounded-xl" />
				</div>
			</div>
		);
	}

	if (!result) {
		return (
			<div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
				<div className="bg-muted rounded-full p-6">
					<FileText className="w-10 h-10 text-muted-foreground" />
				</div>
				<div className="space-y-2">
					<h3 className="text-xl font-semibold text-foreground">
						Hasil diagnosis tidak ditemukan
					</h3>
					<p className="text-muted-foreground max-w-sm mx-auto">
						Mohon periksa kembali URL atau pastikan data diagnosis yang Anda
						cari tersedia.
					</p>
				</div>
				<Button variant="outline" asChild>
					<Link to={backHref as never}>Kembali</Link>
				</Button>
			</div>
		);
	}

	const { patient, diagnosis, method, createdAt, slug } = result;

	return (
		<div className="space-y-8 w-full max-w-[1400px] mx-auto px-4 sm:px-6 pb-12">
			<DiagnosisHeader
				patient={patient}
				createdAt={createdAt}
				slug={slug}
				method={method}
				mentorName={mentorName}
				backHref={backHref}
				editHref={editHref}
			/>

			<div className="grid gap-6 grid-cols-1 lg:grid-cols-12 items-start">
				<div className="lg:col-span-3 space-y-6">
					<PatientInfoCard patient={patient} />
					<AttachmentsCard
						tonguePhotoPath={patient.tonguePhotoPath}
						attachmentPaths={patient.attachmentPaths}
					/>
					<MentorNoteCard slug={slug} />
				</div>

				<div className="lg:col-span-5 space-y-6">
					<AnalysisResultCard diagnosis={diagnosis} />
				</div>

				<div className="lg:col-span-4 space-y-6">
					<ComplaintsCard complaint={patient.complaint} />
					<TreatmentHistoryCard treatment={patient.treatment} />
					<DiseasesCard
						diseases={patient.diseases}
						slug={slug}
						patientName={patient.name}
					/>
					<RecommendationsCard
						diseaseFormulas={diagnosis.diseaseFormulas}
						diseaseDetails={diagnosis.diseaseDetails}
					/>
				</div>
			</div>
		</div>
	);
}
