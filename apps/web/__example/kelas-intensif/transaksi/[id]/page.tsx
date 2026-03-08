import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import { BatchEditForm } from "../../batch/[id]/(components)/edit-form";
import { TransactionAdminTable } from "./(components)/table";
import getAllTransactionForAdmin from "./data";

type Params = Promise<{ id: string }>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const transactions = await getAllTransactionForAdmin(params.id);

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			{/* Section: Header Info */}
			<section className="text-center flex flex-col items-center gap-5">
				<h2>Detail Peserta Kelas</h2>
			</section>

			{/* Section: Transaction Table */}
			<section className="flex justify-center">
				{transactions.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada transaksi tersedia saat ini.
					</p>
				) : (
					<TransactionAdminTable transaction={transactions} />
				)}
			</section>

			{/* Section: Back Button */}
			<section className="flex justify-center">
				<BackButton />
			</section>

			{/* Hidden Components */}
			<ResetLoading />
			<BatchEditForm />
		</main>
	);
}
