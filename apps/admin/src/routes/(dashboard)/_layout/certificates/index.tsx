import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useUpdateCertificateStatus } from "@/features/certificate/api/mutations";
import {
	type CertificateAdminItem,
	useCertificatesAdmin,
} from "@/features/certificate/api/queries";
import { CertificateTable } from "@/features/certificate/components/CertificateTable";
import { api } from "@/lib/api";

export const Route = createFileRoute("/(dashboard)/_layout/certificates/")({
	component: CertificatesAdminPage,
});

function CertificatesAdminPage() {
	const { data, isLoading, isError, error } = useCertificatesAdmin();
	const updateStatus = useUpdateCertificateStatus();
	const [downloadingId, setDownloadingId] = useState<string | null>(null);

	const handleApprove = (item: CertificateAdminItem) => {
		updateStatus.mutate({ id: item.certificateId, status: "APPROVED" });
	};

	const handleDownload = async (item: CertificateAdminItem) => {
		setDownloadingId(item.certificateId);
		try {
			const { data, error } = await api.api.v1
				.certificate({
					id: item.certificateId,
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
				<h1 className="text-xl font-semibold text-gray-800">
					Request Sertifikat
				</h1>
				<p className="text-sm text-gray-500">
					Daftar request sertifikat dari peserta kelas.
				</p>
			</header>

			<CertificateTable
				data={data ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onApprove={handleApprove}
				onDownload={handleDownload}
				downloadingId={downloadingId}
			/>
		</div>
	);
}
