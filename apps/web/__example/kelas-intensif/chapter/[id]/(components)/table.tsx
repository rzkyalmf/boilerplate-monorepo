import { Button } from "@/components/ui/button";
import type { Chapter } from "@/types/models/chapter";

import { DropdownActions } from "./action-dropdown";
import { DeleteChapterButton } from "./delete-button";
import { ChapterEditButton } from "./edit-button";

interface ChapterTableProps {
	chapter: Chapter[];
}

export const ChapterTable = ({ chapter }: ChapterTableProps) => {
	return (
		<div className="px-5 overflow-x-auto">
			<table className="w-full min-w-[700px] text-sm text-center">
				<thead className="bg-yellow-50 text-gray-700 font-semibold">
					<tr>
						<th className="py-3 px-5">No</th>
						<th className="py-3 px-5">Bab/Chapter</th>
						<th className="py-3 px-5">Total Durasi</th>
						<th className="py-3 px-5">Total Pelajaran</th>
						<th className="py-3 px-5">Total Soal</th>
						<th className="py-3 px-5">Action</th>
					</tr>
				</thead>
				<tbody>
					{chapter.map((item) => (
						<tr
							key={item.id}
							className="border-b border-slate-200 text-gray-500 hover:bg-slate-50"
						>
							<td className="py-2 px-5">{item.index}.</td>
							<td className="py-2 px-5">{item.title}</td>
							<td className="py-2 px-5">{item.totalDuration} Menit</td>
							<td className="py-2 px-5">{item.totalLessons}</td>
							<td className="py-2 px-5">{item.totalQuestions}</td>
							<td className="py-2 px-4">
								<div className="flex items-center justify-center gap-2">
									<ChapterEditButton data={item} />
									{item.totalLessons >= 1 ? (
										<Button disabled size={"sm"} variant={"outline"}>
											Hapus
										</Button>
									) : (
										<DeleteChapterButton chapterId={item.id} />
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
