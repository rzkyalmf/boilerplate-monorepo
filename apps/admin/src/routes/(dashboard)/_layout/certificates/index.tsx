import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useUpdateCertificateStatus } from "@/features/certificate/api/mutations";
import {
	type CertificateAdminItem,
	type CertificateStatusFilter,
	useCertificatesAdmin,
} from "@/features/certificate/api/queries";
import { CertificateTable } from "@/features/certificate/components/CertificateTable";
import { api } from "@/lib/api";

export const Route = createFileRoute("/(dashboard)/_layout/certificates/")({
	component: CertificatesAdminPage,
});

function CertificatesAdminPage() {
	const [searchEmail, setSearchEmail] = useState("");
	const [appliedEmail, setAppliedEmail] = useState("");
	const [statusFilter, setStatusFilter] =
		useState<CertificateStatusFilter>("ALL");
	const { data, isLoading, isError, error } = useCertificatesAdmin(
		appliedEmail,
		statusFilter,
	);
	const updateStatus = useUpdateCertificateStatus();
	const [downloadingId, setDownloadingId] = useState<string | null>(null);

	const handleSearch = (event: React.FormEvent) => {
		event.preventDefault();
		setAppliedEmail(searchEmail.trim());
	};

	const handleReset = () => {
		setSearchEmail("");
		setAppliedEmail("");
		setStatusFilter("ALL");
	};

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
				<h1 className="text-xl font-semibold text-gray-800">Sertifikat</h1>
				<p className="text-sm text-gray-500">
					Kelola sertifikat kelas, termasuk yang sudah disetujui.
				</p>
			</header>

			<form
				onSubmit={handleSearch}
				className="flex flex-wrap items-center gap-3"
			>
				<Input
					value={searchEmail}
					onChange={(event) => setSearchEmail(event.target.value)}
					placeholder="Cari email user..."
					type="email"
					className="max-w-xs"
				/>
				<Button type="submit" variant="outline" disabled={!searchEmail.trim()}>
					Cari
				</Button>
				<Button
					type="button"
					variant="ghost"
					onClick={handleReset}
					disabled={!searchEmail && !appliedEmail && statusFilter === "ALL"}
				>
					Reset
				</Button>
				<div className="w-full sm:w-56">
					<Select
						value={statusFilter}
						onValueChange={(value) =>
							setStatusFilter(value as CertificateStatusFilter)
						}
					>
						<SelectTrigger>
							<SelectValue placeholder="Filter status" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="ALL">Semua Status</SelectItem>
							<SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
							<SelectItem value="APPROVED">Approved</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</form>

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
