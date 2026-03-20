import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@ithbi/ui/card";
import { Download, FileText } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useRequestCertificate } from "../api/mutations";
import { useMyCertificates } from "../api/queries";

type ClassCertificateTabProps = {
	courseId?: string;
	courseTitle?: string;
};

export function ClassCertificateTab({
	courseId,
	courseTitle,
}: ClassCertificateTabProps) {
	const { data, isLoading, isError } = useMyCertificates();
	const requestCertificate = useRequestCertificate();
	const [downloadingId, setDownloadingId] = useState<string | null>(null);

	if (!courseId) {
		return (
			<div className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">
				Data kelas tidak tersedia.
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">
				Memuat sertifikat...
			</div>
		);
	}

	if (isError) {
		return (
			<div className="rounded-lg border border-dashed p-6 text-center text-sm text-red-500">
				Gagal memuat data sertifikat.
			</div>
		);
	}

	const certificate =
		(data ?? []).find((item) => item.course?.id === courseId) ?? null;
	const status = certificate?.status ?? "NO_REQUEST";
	const summary = certificate?.examSummary ?? {
		totalExams: 0,
		completedExams: 0,
		averageScore: 0,
		isLocked: false,
	};
	const isApproved = status === "APPROVED";
	const isReview = status === "UNDER_REVIEW";
	const isRequestable = status === "NO_REQUEST";

	const handleRequest = () => {
		requestCertificate.mutate(courseId);
	};

	const handleDownload = async () => {
		if (!certificate) return;
		setDownloadingId(certificate.certificateId);
		try {
			const { data, error } = await api.api.v1
				.certificate({
					id: certificate.certificateId,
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
		<Card className="border border-slate-200">
			<CardHeader className="flex flex-row items-start justify-between gap-4">
				<div className="space-y-1">
					<p className="text-lg font-semibold text-gray-800">
						{courseTitle ?? "Sertifikat Kelas"}
					</p>
					<p className="text-xs text-gray-500">
						Status sertifikat untuk kelas ini.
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
					{status.replace("_", " ")}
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
					<p className="text-xs text-amber-600">Ujian masih terkunci.</p>
				)}
			</CardContent>
			<CardFooter className="flex items-center justify-between gap-2">
				{isRequestable && (
					<Button
						variant="outline"
						size="sm"
						onClick={handleRequest}
						disabled={requestCertificate.isPending}
					>
						Request Sertifikat
					</Button>
				)}
				{isReview && (
					<p className="text-xs text-amber-600">Sertifikat sedang diproses.</p>
				)}
				{isApproved && certificate && (
					<Button
						size="sm"
						onClick={handleDownload}
						disabled={downloadingId === certificate.certificateId}
					>
						<Download className="h-4 w-4 mr-2" />
						{downloadingId === certificate.certificateId
							? "Menyiapkan..."
							: "Download"}
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
