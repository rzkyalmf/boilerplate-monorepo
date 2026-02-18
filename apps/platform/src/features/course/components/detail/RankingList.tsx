import { Crown, Medal, Trophy } from "lucide-react";
import type { UserRanking } from "../../api/queries";

interface RankingListProps {
	rankings: UserRanking[];
}

export function RankingList({ rankings }: RankingListProps) {
	if (rankings.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
				<Trophy className="w-10 h-10 text-slate-300 mb-3" />
				<p className="text-slate-500 font-medium">Belum ada data peringkat</p>
				<p className="text-sm text-slate-400 mt-1">
					Selesaikan materi untuk mendapatkan poin!
				</p>
			</div>
		);
	}

	const getRankIcon = (rank: number) => {
		switch (rank) {
			case 1:
				return <Crown className="w-5 h-5 text-yellow-500 fill-yellow-500" />;
			case 2:
				return <Medal className="w-5 h-5 text-slate-400 fill-slate-400" />;
			case 3:
				return <Medal className="w-5 h-5 text-amber-700 fill-amber-700" />;
			default:
				return (
					<span className="text-slate-500 font-semibold w-5 text-center">
						{rank}
					</span>
				);
		}
	};

	return (
		<div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
			<div className="overflow-x-auto">
				<table className="w-full text-sm text-left">
					<thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-100">
						<tr>
							<th
								scope="col"
								className="px-6 py-4 font-semibold w-20 text-center"
							>
								#
							</th>
							<th scope="col" className="px-6 py-4 font-semibold">
								Peserta
							</th>
							<th scope="col" className="px-6 py-4 font-semibold text-right">
								Submit Terakhir
							</th>
							<th scope="col" className="px-6 py-4 font-semibold text-right">
								Rata-rata
							</th>
							<th scope="col" className="px-6 py-4 font-semibold text-right">
								Total Ujian
							</th>
							<th scope="col" className="px-6 py-4 font-semibold text-right">
								Total XP
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{rankings.map((item, index) => {
							const isTop3 = index < 3;
							return (
								<tr
									key={item.user.id}
									className={`group transition-colors hover:bg-slate-50/50 ${
										isTop3
											? "bg-gradient-to-r from-emerald-50/30 to-transparent"
											: ""
									}`}
								>
									<td className="px-6 py-4">
										<div className="flex items-center justify-center">
											{getRankIcon(item.rank)}
										</div>
									</td>
									<td className="px-6 py-4">
										<div className="flex items-center gap-3">
											<div
												className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
													isTop3 ? "bg-emerald-500" : "bg-slate-400"
												}`}
											>
												{item.user.name.charAt(0).toUpperCase()}
											</div>
											<span
												className={`font-medium ${isTop3 ? "text-slate-900" : "text-slate-600"}`}
											>
												{item.user.name}
											</span>
										</div>
									</td>
									<td className="px-6 py-4 text-right text-slate-600">
										{item.lastSubmitDate
											? new Date(item.lastSubmitDate).toLocaleString("id-ID", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
													second: "2-digit",
												})
											: "-"}
									</td>
									<td className="px-6 py-4 text-right text-slate-600">
										{Math.round(item.averageScore || 0)}
									</td>
									<td className="px-6 py-4 text-right text-slate-600">
										{item.totalExams || 0}
									</td>
									<td className="px-6 py-4 text-right">
										<span
											className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
												isTop3
													? "bg-emerald-100 text-emerald-800"
													: "bg-slate-100 text-slate-600"
											}`}
										>
											{item.totalScore} XP
										</span>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
