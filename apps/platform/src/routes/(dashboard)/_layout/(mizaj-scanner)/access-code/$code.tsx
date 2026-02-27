import { createFileRoute } from "@tanstack/react-router";
import { BackButton } from "@/components/layout/back-button";
import { useGetCodeTransactions } from "@/features/mizaj-scanner/api/queries";
import { CodePointTransactionTable } from "@/features/mizaj-scanner/components/access-code/CodePointTransactionTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/access-code/$code",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { code } = Route.useParams();
	const {
		data: transactions,
		isLoading,
		isError,
	} = useGetCodeTransactions(code);

	return (
		<main className="min-h-full gap-10 flex flex-col items-center p-6 bg-white">
			<section className="text-center">
				<h4 className="text-lg font-medium">
					Transaksi Poin untuk Kode:{" "}
					<span className="font-semibold text-emerald-500">{code}</span>
				</h4>
				<p className="text-gray-600 text-sm">
					Daftar transaksi poin yang menggunakan kode ini.
				</p>
			</section>

			<section className="w-full">
				<CodePointTransactionTable
					transactions={transactions?.slice(0, -1) || []}
					isLoading={isLoading}
					isError={isError}
				/>
			</section>

			<section className="flex justify-center">
				<BackButton />
			</section>
		</main>
	);
}
