import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import { getOnePremiumClass } from "../../(kelas-intensif)/data";
import { CreateBatchButton } from "./(components)/create-button";
import { BatchEditForm } from "./(components)/edit-form";
import { BatchTable } from "./(components)/table";
import { getAllBatch } from "./data";

type Params = Promise<{ id: string }>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const batches = await getAllBatch(params.id);
	const premiumClass = await getOnePremiumClass(params.id);

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			{/* Section 1 */}
			<section className="text-center flex items-center flex-col justify-center gap-5">
				{!premiumClass ? (
					<h2 className="text-center text-gray-500">Batch tidak ditemukan.</h2>
				) : (
					<>
						<h2 className="w-1/2 mx-auto">
							{premiumClass.level && premiumClass.level !== "-"
								? `${premiumClass.title} - ${premiumClass.level}`
								: premiumClass.title}
						</h2>
						<CreateBatchButton premiumClassId={premiumClass.id} />
					</>
				)}
			</section>

			{/* Section 2 */}
			<section className="flex items-center justify-center">
				{batches.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada chapter tersedia saat ini.
					</p>
				) : (
					<BatchTable batchPremiumClass={batches} />
				)}
			</section>

			{/* Section 3 */}
			<section className="flex items-center justify-center">
				<BackButton />
			</section>

			{/* Context Jotai */}
			<ResetLoading />
			<BatchEditForm />
		</main>
	);
}
