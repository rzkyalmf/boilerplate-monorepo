import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import toast from "react-hot-toast";
import {
	useCreateManualInstallmentPayment,
	useTogglePremiumClassAccessBanned,
} from "@/features/courses/api/mutations";
import {
	type TransactionAdminItem,
	useBatchesByClassId,
	useTransactionsByBatchPremiumClassId,
} from "@/features/courses/api/queries";
import { TransactionTable } from "@/features/courses/components/transaction/TransactionTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/batch/$batchPremiumClassId/transactions/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId, batchPremiumClassId } = Route.useParams();
	const { data: batches } = useBatchesByClassId(classId);
	const {
		data: transactions,
		isLoading,
		isError,
		error,
	} = useTransactionsByBatchPremiumClassId(batchPremiumClassId);

	const toggleBanned = useTogglePremiumClassAccessBanned(batchPremiumClassId);
	const manualInstallment =
		useCreateManualInstallmentPayment(batchPremiumClassId);

	const matchedBatch = batches?.find(
		(item) =>
			"batchPremiumClassId" in item &&
			item.batchPremiumClassId === batchPremiumClassId,
	);
	const batchName =
		matchedBatch && "batchName" in matchedBatch
			? (matchedBatch.batchName ?? "Transaksi Batch")
			: "Transaksi Batch";

	const handleToggleBanned = (item: TransactionAdminItem) => {
		const premiumClassAccessId =
			"premiumClassAccessId" in item ? item.premiumClassAccessId : null;
		if (!premiumClassAccessId) {
			toast.error("Premium class access ID tidak ditemukan");
			return;
		}
		toggleBanned.mutate(premiumClassAccessId);
	};

	const handleManualInstallment = (item: TransactionAdminItem) => {
		manualInstallment.mutate(item.id);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">{batchName}</h1>
				<p className="text-sm text-gray-500">
					Detail transaksi dan status peserta batch ini.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button variant="outline" asChild>
					<Link to="/courses/$classId/batch" params={{ classId }}>
						Kembali
					</Link>
				</Button>
			</div>

			<TransactionTable
				data={transactions ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onToggleBanned={handleToggleBanned}
				onManualInstallment={handleManualInstallment}
			/>
		</div>
	);
}
