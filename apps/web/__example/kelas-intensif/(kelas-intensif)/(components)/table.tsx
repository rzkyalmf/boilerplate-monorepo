import { Button } from "@/components/ui/button";
import { currencyFormat } from "@/libs/currency-format";
import type { PremiumClass } from "@/types/models/premium-class";

import { DropdownActions } from "./action-dropdown";
import { DeletePremiumClassButton } from "./delete-button";
import { PremiumClassEditButton } from "./edit-button";

interface PremiumClassTableProps {
	data: PremiumClass[];
}

export const PremiumClassTable = ({ data }: PremiumClassTableProps) => {
	return (
		<section className="flex items-start justify-center px-5">
			<table className="min-w-full bg-white text-sm text-center">
				<thead className="bg-yellow-50 text-gray-700 font-semibold">
					<tr>
						<th className="py-3 px-5">No</th>
						<th className="py-3 px-5">Nama Kelas</th>
						<th className="py-3 px-5">Type</th>
						<th className="py-3 px-5">Level</th>
						<th className="py-3 px-5">Harga</th>
						<th className="py-3 px-5">Cicilan</th>
						<th className="py-3 px-5">Total</th>
						<th className="py-3 px-5">/ Bulan</th>
						<th className="py-3 px-5">Durasi</th>
						<th className="py-3 px-5">Batch</th>
						<th className="py-3 px-5">Action</th>
					</tr>
				</thead>
				<tbody>
					{data.map((item, index) => (
						<tr
							key={item.id}
							className="border-b border-slate-200 text-gray-500 hover:bg-slate-50"
						>
							<td className="py-2 px-5">{index + 1}.</td>
							<td className="py-2 px-5 font-semibold text-left">
								{item.title}
							</td>
							<td className="py-2 px-5">{item.typeClass}</td>
							<td className="py-2 px-5">{item.level || "-"}</td>
							<td className="py-2 px-5">{currencyFormat(item.price)}</td>
							<td className="py-2 px-5">
								{item.isInstallmentAvailable ? (
									<span className="text-green-600">Active</span>
								) : (
									<span className="text-red-500">Inactive</span>
								)}
							</td>
							<td className="py-2 px-4">
								{item.installmentTotal
									? currencyFormat(item.installmentTotal)
									: "-"}
							</td>
							<td className="py-2 px-4">
								{item.installmentPerMonth
									? currencyFormat(item.installmentPerMonth)
									: "-"}
							</td>
							<td className="py-2 px-4">
								{item.installmentMonths
									? `${item.installmentMonths.toString()} bln`
									: "-"}
							</td>
							<td className="py-2 px-4">{item.totalBatch}</td>
							<td className="py-2 px-4">
								<div className="flex items-center justify-center gap-2">
									<PremiumClassEditButton data={item} />
									<DropdownActions data={item} />

									{item.totalBatch >= 1 ? (
										<Button disabled size={"sm"} variant={"outline"}>
											Hapus
										</Button>
									) : (
										<DeletePremiumClassButton premiumClassId={item.id} />
									)}
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
};
