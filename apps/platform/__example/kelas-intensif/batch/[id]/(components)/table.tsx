import { Button } from "@/components/ui/button";
import type { BatchPremiumClass } from "@/types/models/batch";

import { DropdownActions } from "./action-dropdown";
import { ActiveButton } from "./active-button";
import { AddTransactionButton } from "./add-transaction-button";
import { DeleteBatchButton } from "./delete-button";
import { BatchEditButton } from "./edit-button";

interface BatchTableProps {
	batchPremiumClass: BatchPremiumClass[];
}

export const BatchTable = ({ batchPremiumClass }: BatchTableProps) => {
	return (
		<div className="px-5 overflow-x-auto">
			<table className="w-full min-w-[700px] text-sm text-center">
				<thead className="bg-yellow-50 text-gray-700 font-semibold">
					<tr>
						<th className="py-3 px-5">No</th>
						<th className="py-3 px-5">Nama Batch</th>
						<th className="py-3 px-5">Tanggal</th>
						<th className="py-3 px-5">Transaksi</th>
						<th className="py-3 px-5">Transaksi Sukses</th>
						<th className="py-3 px-5">Status</th>
						<th className="py-3 px-5">Action</th>
					</tr>
				</thead>
				<tbody>
					{batchPremiumClass.map((item, index) => (
						<tr
							key={item.batchId}
							className="border-b border-slate-200 text-gray-500 hover:bg-slate-50"
						>
							<td className="py-2 px-5">{index + 1}.</td>
							<td className="py-2 px-5">{item.batchName}</td>
							<td className="py-2 px-5">{item.date}</td>
							<td className="py-2 px-5">{item.totalTransactions || 0}</td>
							<td className="py-2 px-5">{item.totalPaidTransactions || 0}</td>
							<td className="py-2 px-5">
								<ActiveButton
									batchPremiumClassId={item.batchPremiumClassId}
									isActive={item.batchActive}
								/>
							</td>
							<td className="py-2 px-4">
								<div className="flex items-center justify-center gap-2">
									<BatchEditButton batchPremiumClass={item} />
									<AddTransactionButton
										batchPremiumClassId={item.batchPremiumClassId}
									/>
									{item.totalTransactions >= 1 ? (
										<Button variant={"outline"} disabled size={"sm"}>
											Hapus
										</Button>
									) : (
										<DeleteBatchButton
											batchPremiumClassId={item.batchPremiumClassId}
										/>
									)}
									<DropdownActions data={item} />
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
