import { currencyFormat } from "@/libs/currency-format";
import { formatDate } from "@/libs/dates-format";
import type { TransactionForAdmin } from "@/types/models/transaction";

import { BannedButton } from "../../../transaksi/[id]/(components)/banned-button";
import { ManualInstallmentButton } from "../../../transaksi/[id]/(components)/manual-installment-button";

interface AccessTableProps {
	transaction: TransactionForAdmin[];
}

export const AccessAdminTable = ({ transaction }: AccessTableProps) => {
	return (
		<div className="px-5 overflow-x-auto">
			<table className="w-full min-w-[700px] text-sm text-center">
				<thead className="bg-yellow-50 text-gray-700 font-semibold">
					<tr>
						<th className="py-3 px-5">No</th>
						<th className="py-3 px-5">Nama</th>
						<th className="py-3 px-5">Status</th>
						<th className="py-3 px-5">Harga</th>
						<th className="py-3 px-5">Metode Bayar</th>
						<th className="py-3 px-5">Pembayaran Ke</th>
						<th className="py-3 px-5">/ Bulan</th>
						<th className="py-3 px-5">Jatuh Tempo</th>
						<th className="py-3 px-5">Action</th>
					</tr>
				</thead>
				<tbody>
					{transaction.map((item, index) => (
						<tr
							key={item.id}
							className="border-b border-slate-200 text-gray-500 hover:bg-slate-50"
						>
							<td className="py-2 px-5">{index + 1}.</td>
							<td className="py-2 px-5 font-semibold text-left">{item.name}</td>
							<td className="py-2 px-5">
								{item.onBanned ? (
									<span className="text-red-600">Tidak Aktif</span>
								) : (
									<span className="text-green-600">Active</span>
								)}
							</td>
							<td className="py-2 px-5">{currencyFormat(item.amount)}</td>
							<td className="py-2 px-5">
								{item.paymentPlan === "FULL" ? "Full Bayar" : "Cicilan"}
							</td>
							<td className="py-2 px-5">
								{item.isFullyPaid ? (
									<span className="text-green-600">Lunas</span>
								) : (
									<span className="text-yellow-600">
										{`${item.installmentPaidCount?.toString() ?? "-"} dari ${
											item.installmentMonths?.toString() ?? "-"
										}x`}
									</span>
								)}
							</td>
							<td className="py-2 px-5">
								{item.installmentPerMonth
									? currencyFormat(item.installmentPerMonth)
									: "-"}
							</td>
							<td
								className={`py-2 px-5 ${
									item.installmentDueDate
										? new Date(item.installmentDueDate) < new Date()
											? "text-red-500"
											: "text-green-600"
										: ""
								}`}
							>
								{item.installmentDueDate
									? formatDate(item.installmentDueDate)
									: "-"}
							</td>
							<td className="py-2 px-5">
								<div className="flex items-center justify-center gap-2">
									<BannedButton
										premiumClassAccessId={item.premiumClassAccessId}
										onBanned={item.onBanned}
									/>
									{item.paymentPlan === "INSTALLMENT" && (
										<ManualInstallmentButton
											transactionPremiumClassId={item.id}
											disabled={item.isFullyPaid}
										/>
									)}
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
