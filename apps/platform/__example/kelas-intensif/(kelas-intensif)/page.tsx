import { ResetLoading } from "@/components/loading/reset-loading";

import { CreatePremiumClassButton } from "./(components)/create-button";
import { PremiumClassEditForm } from "./(components)/edit-form";
import { PremiumClassTable } from "./(components)/table";
import { getAllPremiumClass } from "./data";

export default async function Page() {
	const premiumClass = await getAllPremiumClass();

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			{/* Section 1 */}
			<section className="text-center flex items-center flex-col justify-center gap-5">
				<h2 className="w-3/4 mx-auto">Kelas Intensif</h2>
				<CreatePremiumClassButton />
			</section>

			{/* Section 2 */}
			<section className="flex items-center justify-center">
				{premiumClass.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada kelas tersedia saat ini.
					</p>
				) : (
					<PremiumClassTable data={premiumClass} />
				)}
			</section>

			{/* Context Jotai */}
			<ResetLoading />
			<PremiumClassEditForm />
		</main>
	);
}
