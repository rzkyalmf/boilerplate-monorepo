import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { DataTable } from "@ithbi/ui/data-table";
import { Download } from "lucide-react";
import type { CertificateAdminItem } from "../api/queries";

type CertificateTableProps = {
	data: CertificateAdminItem[];
	isLoading: boolean;
	isError: boolean;
	errorMessage: string;
	onApprove: (item: CertificateAdminItem) => void;
	onDownload: (item: CertificateAdminItem) => void;
	downloadingId?: string | null;
};

export function CertificateTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onApprove,
	onDownload,
	downloadingId,
}: CertificateTableProps) {
	const rows = data.map((item) => ({
		...item,
		id: item.certificateId,
	}));

	return (
		<DataTable
			data={rows}
			isLoading={isLoading}
			isError={isError}
			errorMessage={errorMessage}
			emptyMessage="Belum ada data sertifikat."
			columns={[
				{
					header: "Kelas",
					cell: (item) =>
						item.course?.level
							? `${item.course?.title ?? "-"} (${item.course.level})`
							: (item.course?.title ?? "-"),
				},
				{
					header: "User",
					cell: (item) => item.user.name,
				},
				{
					header: "Status",
					cell: (item) => (
						<Badge
							variant="outline"
							className={
								item.status === "APPROVED"
									? "border-emerald-200 text-emerald-700 bg-emerald-50"
									: item.status === "UNDER_REVIEW"
										? "border-amber-200 text-amber-700 bg-amber-50"
										: "border-slate-200 text-slate-600 bg-slate-50"
							}
						>
							{item.status.replace("_", " ")}
						</Badge>
					),
					className: "text-center",
				},
				{
					header: "Ujian",
					cell: (item) =>
						`${item.examSummary.completedExams}/${item.examSummary.totalExams}`,
					className: "text-center",
				},
				{
					header: "Nilai",
					cell: (item) => item.examSummary.averageScore,
					className: "text-center",
				},
				{
					header: "Action",
					cell: (item) => (
						<div className="flex items-center justify-center gap-2">
							<Button
								size="sm"
								disabled={item.status !== "UNDER_REVIEW"}
								onClick={() => onApprove(item)}
							>
								Approve
							</Button>
							<Button
								size="sm"
								variant="outline"
								disabled={
									item.status !== "APPROVED" ||
									downloadingId === item.certificateId
								}
								onClick={() => onDownload(item)}
							>
								<Download className="h-4 w-4 mr-2" />
								{downloadingId === item.certificateId
									? "Memuat..."
									: "Download"}
							</Button>
						</div>
					),
					className: "text-center",
				},
			]}
		/>
	);
}
