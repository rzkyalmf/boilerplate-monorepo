import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@ithbi/ui/card";
import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { useState } from "react";
import { useRequestCertificate } from "@/features/certificate/api/mutations";
import { useMyCertificates } from "@/features/certificate/api/queries";
import { api } from "@/lib/api";

export const Route = createFileRoute("/(dashboard)/_layout/certificates/")({
	component: CertificatesPage,
});

function CertificatesPage() {
	const { data, isLoading, isError } = useMyCertificates();
	const requestCertificate = useRequestCertificate();
	const [downloadingId, setDownloadingId] = useState<string | null>(null);

	const handleRequest = (courseId: string) => {
		requestCertificate.mutate(courseId);
	};

	const handleDownload = async (certificateId: string) => {
		setDownloadingId(certificateId);
		try {
			const { data, error } = await api.api.v1
				.certificate({
					id: certificateId,
				})
				.download.get();
			if (error) {
				throw new Error(
					(error.value as { message?: string })?.message ??
						"Gagal mengunduh sertifikat",
				);
			}

			const payload = data.data;
			const binary = atob(payload.data);
			const bytes = new Uint8Array(binary.length);
			for (let i = 0; i < binary.length; i += 1) {
				bytes[i] = binary.charCodeAt(i);
			}
			const blob = new Blob([bytes], { type: payload.contentType });
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = payload.filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
		} finally {
			setDownloadingId(null);
		}
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Sertifikat</h1>
				<p className="text-sm text-gray-500">
					Ajukan dan unduh sertifikat kelas Anda.
				</p>
			</header>

			{isLoading && <p className="text-sm text-gray-500">Memuat data...</p>}
			{isError && (
				<p className="text-sm text-red-500">Gagal memuat data sertifikat.</p>
			)}

			<div className="grid gap-4 md:grid-cols-2">
				{(data ?? []).map((item) => {
					const isApproved = item.status === "APPROVED";
					const isReview = item.status === "UNDER_REVIEW";
					const isRequestable = item.status === "NO_REQUEST";
					const summary = item.examSummary;

					return (
						<Card key={item.certificateId} className="border border-slate-200">
							<CardHeader className="flex flex-row items-start justify-between gap-4">
								<div className="space-y-1">
									<p className="text-lg font-semibold text-gray-800">
										{item.course?.title ?? "Kelas"}
									</p>
									<p className="text-xs text-gray-500">
										{item.course?.slug ?? "-"}
									</p>
								</div>
								<Badge
									variant={isApproved ? "default" : "secondary"}
									className={
										isApproved
											? "bg-emerald-100 text-emerald-700 border-emerald-200"
											: isReview
												? "bg-amber-100 text-amber-700 border-amber-200"
												: "bg-slate-100 text-slate-600 border-slate-200"
									}
								>
									{item.status.replace("_", " ")}
								</Badge>
							</CardHeader>
							<CardContent className="space-y-3">
								<div className="flex items-center gap-2 text-xs text-gray-500">
									<FileText className="h-4 w-4" />
									<span>
										{summary.completedExams}/{summary.totalExams} ujian selesai
									</span>
									<span>•</span>
									<span>Skor rata-rata {summary.averageScore}</span>
								</div>
								{summary.isLocked && (
									<p className="text-xs text-amber-600">
										Ujian masih terkunci.
									</p>
								)}
							</CardContent>
							<CardFooter className="flex items-center justify-between gap-2">
								{isRequestable && (
									<Button
										variant="outline"
										size="sm"
										onClick={() => handleRequest(item.course?.id ?? "")}
										disabled={!item.course?.id || requestCertificate.isPending}
									>
										Request Sertifikat
									</Button>
								)}
								{isReview && (
									<p className="text-xs text-amber-600">
										Sertifikat sedang diproses.
									</p>
								)}
								{isApproved && (
									<Button
										size="sm"
										onClick={() => handleDownload(item.certificateId)}
										disabled={downloadingId === item.certificateId}
									>
										<Download className="h-4 w-4 mr-2" />
										{downloadingId === item.certificateId
											? "Menyiapkan..."
											: "Download"}
									</Button>
								)}
							</CardFooter>
						</Card>
					);
				})}
			</div>
		</div>
	);
}
