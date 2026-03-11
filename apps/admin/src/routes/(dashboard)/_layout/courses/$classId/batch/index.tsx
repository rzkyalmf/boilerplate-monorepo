import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
	useCreateBatch,
	useCreateTransactionByEmail,
	useDeleteBatch,
	useToggleBatchActive,
	useUpdateBatch,
	useUpdateTransactionBatchForClass,
} from "@/features/courses/api/mutations";
import {
	type BatchListItem,
	useBatchesByClassId,
	usePremiumClass,
	useTransactionsByEmailAndClassId,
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
	const [searchEmail, setSearchEmail] = useState("");
	const [lastSearchEmail, setLastSearchEmail] = useState("");
	const [searchEnabled, setSearchEnabled] = useState(false);
	const [isSearching, setIsSearching] = useState(false);
	const [selectedBatch, setSelectedBatch] = useState<Record<string, string>>(
		{},
	);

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
	const updateTransactionBatch = useUpdateTransactionBatchForClass(classId);
	const createTransaction = useCreateTransactionByEmail(
		transactionBatch && "batchPremiumClassId" in transactionBatch
			? transactionBatch.batchPremiumClassId
			: "",
	);

	const { refetch: refetchSearchTransactions, ...searchTransactions } =
		useTransactionsByEmailAndClassId(classId, lastSearchEmail, false);

	const classTitle = premiumClass
		? premiumClass.level
			? `${premiumClass.title} - ${premiumClass.level}`
			: premiumClass.title
		: "Batch Kelas";

	const batchOptions = useMemo(
		() =>
			(batches ?? []).filter(
				(item): item is BatchListItem & { batchPremiumClassId: string } =>
					"batchPremiumClassId" in item,
			),
		[batches],
	);

	const batchNameById = useMemo(() => {
		const map = new Map<string, string>();
		batchOptions.forEach((item) => {
			map.set(
				item.batchPremiumClassId,
				"batchName" in item ? (item.batchName ?? "-") : "-",
			);
		});
		return map;
	}, [batchOptions]);

	const searchResults = searchTransactions.data ?? [];
	const hasSearchResults = searchResults.length > 0;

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

	const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!searchEmail) return;
		setLastSearchEmail(searchEmail);
		setSearchEnabled(true);
	};

	const handleUpdateTransactionBatch = (
		transactionId: string,
		currentBatchId: string,
	) => {
		const targetBatchPremiumClassId =
			selectedBatch[transactionId] ?? currentBatchId;
		if (!targetBatchPremiumClassId) {
			toast.error("Batch target tidak ditemukan");
			return;
		}
		if (targetBatchPremiumClassId === currentBatchId) {
			toast.error("Batch tidak berubah");
			return;
		}
		updateTransactionBatch.mutate({
			transactionId,
			targetBatchPremiumClassId,
		});
	};

	useEffect(() => {
		if (!searchEnabled || !lastSearchEmail) return;
		setIsSearching(true);
		refetchSearchTransactions().finally(() => setIsSearching(false));
	}, [lastSearchEmail, searchEnabled, refetchSearchTransactions]);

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

			<section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
				<div>
					<h2 className="text-sm font-semibold text-gray-800">
						Cari Peserta Berdasarkan Email
					</h2>
					<p className="text-xs text-gray-500">
						Tampilkan batch peserta dan ubah jika diperlukan.
					</p>
				</div>
				<form onSubmit={handleSearch} className="flex flex-wrap gap-3">
					<Input
						value={searchEmail}
						onChange={(event) => {
							setSearchEmail(event.target.value);
							setSearchEnabled(false);
						}}
						placeholder="nama@email.com"
						type="email"
						className="max-w-xs"
					/>
					<Button
						type="submit"
						variant="outline"
						disabled={!searchEmail || isSearching}
					>
						{isSearching ? "Mencari..." : "Cari"}
					</Button>
				</form>

				{searchEnabled && (
					<div className="space-y-3">
						{isSearching && (
							<p className="text-sm text-gray-500">Mencari transaksi...</p>
						)}
						{!isSearching && searchTransactions.isError && (
							<p className="text-sm text-red-500">
								{searchTransactions.error instanceof Error
									? searchTransactions.error.message
									: "Gagal mencari transaksi"}
							</p>
						)}
						{!isSearching &&
							!searchTransactions.isError &&
							hasSearchResults && (
								<div className="space-y-3">
									{searchResults.map((item) => {
										const currentBatchName =
											batchNameById.get(item.batchPremiumClassId) ?? "-";
										return (
											<div
												key={item.id}
												className="rounded-lg border border-gray-100 p-4 space-y-3"
											>
												<div className="flex flex-wrap items-center justify-between gap-3">
													<div>
														<p className="text-xs text-gray-500">Nama</p>
														<p className="text-sm font-semibold text-gray-800">
															{item.name ?? "-"}
														</p>
													</div>
													<div>
														<p className="text-xs text-gray-500">
															Batch Saat Ini
														</p>
														<p className="text-sm font-semibold text-gray-800">
															{item.batchName ?? currentBatchName}
														</p>
													</div>
												</div>
												<div className="flex flex-wrap items-center gap-3">
													<Select
														value={
															selectedBatch[item.id] ?? item.batchPremiumClassId
														}
														onValueChange={(value) =>
															setSelectedBatch((prev) => ({
																...prev,
																[item.id]: value,
															}))
														}
													>
														<SelectTrigger className="w-56">
															<SelectValue placeholder="Pilih batch" />
														</SelectTrigger>
														<SelectContent>
															{batchOptions.map((batch) => (
																<SelectItem
																	key={batch.batchPremiumClassId}
																	value={batch.batchPremiumClassId}
																>
																	{"batchName" in batch
																		? (batch.batchName ?? "-")
																		: "Batch"}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
													<Button
														type="button"
														onClick={() =>
															handleUpdateTransactionBatch(
																item.id,
																item.batchPremiumClassId,
															)
														}
														disabled={updateTransactionBatch.isPending}
													>
														{updateTransactionBatch.isPending
															? "Memperbarui..."
															: "Ganti Batch"}
													</Button>
												</div>
											</div>
										);
									})}
								</div>
							)}
						{!isSearching &&
							!searchTransactions.isError &&
							!hasSearchResults && (
								<p className="text-sm text-gray-500">
									Tidak ada transaksi ditemukan.
								</p>
							)}
					</div>
				)}
			</section>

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
