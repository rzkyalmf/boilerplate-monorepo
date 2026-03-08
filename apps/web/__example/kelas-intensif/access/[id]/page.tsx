import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import { AccessAdminTable } from "./(components)/table";
import getAllTransaction from "./data";

type Params = Promise<{ id: string }>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const transactions = await getAllTransaction(params.id);

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			<section className="text-center flex flex-col items-center gap-5">
				<h2>Detail Request Akses Peserta</h2>
			</section>

			<section className="flex justify-center">
				{transactions.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada data request access tersedia saat ini.
					</p>
				) : (
					<AccessAdminTable transaction={transactions} />
				)}
			</section>

			<section className="flex justify-center">
				<BackButton />
			</section>

			<ResetLoading />
		</main>
	);
}
