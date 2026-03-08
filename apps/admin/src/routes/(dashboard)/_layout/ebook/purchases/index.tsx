import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	useDeleteEbookPurchase,
	useUpdateEbookPurchaseStatus,
} from "@/features/ebook/api/mutations";
import {
	type EbookPurchaseAdminItem,
	useEbookPurchasesAdmin,
} from "@/features/ebook/api/queries";
import { EbookPurchaseTable } from "@/features/ebook/components/EbookPurchaseTable";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/purchases/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { data, isLoading, isError, error } = useEbookPurchasesAdmin();
	const updateStatus = useUpdateEbookPurchaseStatus();
	const deletePurchase = useDeleteEbookPurchase();

	const handleApprove = (item: EbookPurchaseAdminItem) => {
		updateStatus.mutate({ id: item.purchaseId, status: "APPROVED" });
	};

	const handleReject = (item: EbookPurchaseAdminItem) => {
		updateStatus.mutate({ id: item.purchaseId, status: "REJECTED" });
	};

	const handleDelete = (item: EbookPurchaseAdminItem) => {
		const confirmed = window.confirm(
			"Hapus data pembelian ini? Tindakan ini tidak bisa dibatalkan.",
		);
		if (!confirmed) return;
		deletePurchase.mutate(item.purchaseId);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">
					Riwayat Pembelian Ebook
				</h1>
				<p className="text-sm text-gray-500">
					Daftar user yang request atau membeli ebook.
				</p>
			</header>

			<div className="flex items-center justify-between">
				<Button variant="outline" asChild>
					<Link to={"/ebook" as never}>Kembali</Link>
				</Button>
			</div>

			<EbookPurchaseTable
				data={data ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onApprove={handleApprove}
				onReject={handleReject}
				onDelete={handleDelete}
			/>
		</div>
	);
}
