import Link from "next/link";

import type { Lesson } from "@/types/models/lesson";

import { DeleteLessonButton } from "./delete-button";
import { LessonEditButton } from "./edit-button";

interface ChapterTableProps {
	lesson: Lesson[];
}

export const LessonTable = ({ lesson }: ChapterTableProps) => {
	return (
		<div className="px-5 overflow-x-auto">
			<table className="w-full min-w-[700px] text-sm text-center">
				<thead className="bg-yellow-50 text-gray-700 font-semibold">
					<tr>
						<th className="py-3 px-5">No</th>
						<th className="py-3 px-5">Nama Pelajaran</th>
						<th className="py-3 px-5">Video URL</th>
						<th className="py-3 px-5">File PDF</th>
						<th className="py-3 px-5">Durasi</th>
						<th className="py-3 px-5">Action</th>
					</tr>
				</thead>
				<tbody>
					{lesson.map((item) => (
						<tr
							key={item.id}
							className="border-b border-slate-200 text-gray-500 hover:bg-slate-50"
						>
							<td className="py-2 px-5">{item.index}.</td>
							<td className="py-2 px-5">{item.title}</td>
							<td className="py-2 px-5">{item.videoUrl}</td>
							<td className="py-2 px-5">
								{item.filePdf ? (
									<Link
										href={`${process.env.NEXT_PUBLIC_S3_URL}/${item.filePdf}`}
										target="_blank"
										rel="noopener noreferrer"
										className="text-blue-400 hover:underline"
									>
										Lihat File
									</Link>
								) : (
									<span className="text-gray-400">Tidak ada file</span>
								)}
							</td>
							<td className="py-2 px-5">{item.time} Menit</td>
							<td className="py-2 px-4">
								<div className="flex items-center justify-center gap-2">
									<LessonEditButton data={item} />
									<DeleteLessonButton lessonId={item.id} />
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
