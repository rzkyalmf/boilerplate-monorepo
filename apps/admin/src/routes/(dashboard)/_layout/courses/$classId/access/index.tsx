import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import toast from "react-hot-toast";
import {
	useCreateManualInstallmentPaymentForClass,
	useTogglePremiumClassAccessBannedForClass,
} from "@/features/courses/api/mutations";
import {
	type TransactionAdminItem,
	useBannedTransactionsByClassId,
	usePremiumClass,
} from "@/features/courses/api/queries";
import { TransactionTable } from "@/features/courses/components/transaction/TransactionTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/access/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId } = Route.useParams();
	const { data: premiumClass } = usePremiumClass(classId);
	const {
		data: transactions,
		isLoading,
		isError,
		error,
	} = useBannedTransactionsByClassId(classId);

	const toggleBanned = useTogglePremiumClassAccessBannedForClass(classId);
	const manualInstallment = useCreateManualInstallmentPaymentForClass(classId);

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
				<h1 className="text-xl font-semibold text-gray-800">
					{premiumClass?.title ?? "Akses Peserta"}
				</h1>
				<p className="text-sm text-gray-500">
					Daftar peserta yang aksesnya diblokir untuk kelas ini.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button variant="outline" asChild>
					<Link to="/courses">Kembali</Link>
				</Button>
			</div>

			<TransactionTable
				data={transactions ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat akses peserta"
				}
				onToggleBanned={handleToggleBanned}
				onManualInstallment={handleManualInstallment}
			/>
		</div>
	);
}
