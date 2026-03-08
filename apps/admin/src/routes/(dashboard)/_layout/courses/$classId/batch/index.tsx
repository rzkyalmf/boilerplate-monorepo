import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import {
	useCreateBatch,
	useCreateTransactionByEmail,
	useDeleteBatch,
	useToggleBatchActive,
	useUpdateBatch,
} from "@/features/courses/api/mutations";
import {
	type BatchListItem,
	useBatchesByClassId,
	usePremiumClass,
} from "@/features/courses/api/queries";
import { BatchFormDialog } from "@/features/courses/components/batch/BatchFormDialog";
import { BatchTable } from "@/features/courses/components/batch/BatchTable";
import { TransactionCreateDialog } from "@/features/courses/components/transaction/TransactionCreateDialog";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/batch/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId } = Route.useParams();
	const [editingBatch, setEditingBatch] = useState<BatchListItem | null>(null);
	const [transactionBatch, setTransactionBatch] =
		useState<BatchListItem | null>(null);

	const { data: premiumClass } = usePremiumClass(classId);
	const {
		data: batches,
		isLoading,
		isError,
		error,
	} = useBatchesByClassId(classId);
	const createBatch = useCreateBatch(classId);
	const updateBatch = useUpdateBatch(classId);
	const deleteBatch = useDeleteBatch(classId);
	const toggleActive = useToggleBatchActive(classId);
	const createTransaction = useCreateTransactionByEmail(
		transactionBatch && "batchPremiumClassId" in transactionBatch
			? transactionBatch.batchPremiumClassId
			: "",
	);

	const classTitle = premiumClass
		? premiumClass.level
			? `${premiumClass.title} - ${premiumClass.level}`
			: premiumClass.title
		: "Batch Kelas";

	const handleUpdate = (payload: { batchName: string; date: string }) => {
		if (!editingBatch) return;
		const batchId =
			"batchId" in editingBatch ? editingBatch.batchId : undefined;
		if (!batchId) {
			toast.error("Batch ID tidak ditemukan");
			return;
		}
		updateBatch.mutate(
			{
				id: batchId,
				batchName: payload.batchName,
				date: payload.date,
			},
			{
				onSuccess: () => setEditingBatch(null),
			},
		);
	};

	const handleDelete = (item: BatchListItem) => {
		const batchPremiumClassId =
			"batchPremiumClassId" in item ? item.batchPremiumClassId : null;
		const totalTransactions =
			"totalTransactions" in item ? item.totalTransactions : 0;

		if (!batchPremiumClassId) {
			toast.error("Batch premium class ID tidak ditemukan");
			return;
		}

		if (totalTransactions > 0) {
			toast.error("Batch memiliki transaksi");
			return;
		}

		const batchName = "batchName" in item ? (item.batchName ?? "") : "";
		const confirmed = window.confirm(
			`Hapus batch "${batchName}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteBatch.mutate(batchPremiumClassId);
	};

	const handleToggleActive = (item: BatchListItem) => {
		const batchPremiumClassId =
			"batchPremiumClassId" in item ? item.batchPremiumClassId : null;
		if (!batchPremiumClassId) {
			toast.error("Batch premium class ID tidak ditemukan");
			return;
		}
		toggleActive.mutate(batchPremiumClassId);
	};

	const handleCreateTransaction = (payload: {
		email: string;
		paymentPlan: "FULL" | "INSTALLMENT";
		installmentMonths?: number;
	}) => {
		if (!transactionBatch || !("batchPremiumClassId" in transactionBatch)) {
			toast.error("Batch premium class ID tidak ditemukan");
			return;
		}
		createTransaction.mutate(payload, {
			onSuccess: () => setTransactionBatch(null),
		});
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">{classTitle}</h1>
				<p className="text-sm text-gray-500">Kelola batch kelas ini.</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					type="button"
					onClick={() => createBatch.mutate()}
					disabled={createBatch.isPending}
				>
					{createBatch.isPending ? "Membuat..." : "Tambah Batch"}
				</Button>
				<Button variant="outline" asChild>
					<Link to="/courses">Kembali</Link>
				</Button>
			</div>

			<BatchTable
				data={batches ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				classId={classId}
				onEdit={(item) => setEditingBatch(item)}
				onDelete={handleDelete}
				onToggleActive={handleToggleActive}
				onAddTransaction={(item) => setTransactionBatch(item)}
			/>

			<BatchFormDialog
				open={Boolean(editingBatch)}
				onOpenChange={(value) => {
					if (!value) setEditingBatch(null);
				}}
				initialData={editingBatch}
				onSubmit={handleUpdate}
				isSubmitting={updateBatch.isPending}
			/>

			<TransactionCreateDialog
				open={Boolean(transactionBatch)}
				onOpenChange={(value) => {
					if (!value) setTransactionBatch(null);
				}}
				onSubmit={handleCreateTransaction}
				isSubmitting={createTransaction.isPending}
			/>
		</div>
	);
}
