import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import { getOneChapter } from "../../chapter/[id]/data";
import { CreateLessonButton } from "./(components)/create-button";
import { LessonEditForm } from "./(components)/edit-form";
import { LessonTable } from "./(components)/table";
import { getAllLessonByChapterId } from "./data";

type Params = Promise<{ id: string }>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const lessons = await getAllLessonByChapterId(params.id);
	const chapter = await getOneChapter(params.id);

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			{/* Section 1 */}
			<section className="text-center flex items-center flex-col justify-center gap-5">
				{!chapter ? (
					<h2 className="text-center text-gray-500">
						Video pelajaran belum ada.
					</h2>
				) : (
					<>
						<h2 className="w-1/2 mx-auto">{chapter.title}</h2>
						<CreateLessonButton chapterId={chapter.id} />
					</>
				)}
			</section>

			{/* Section 2 */}
			<section className="flex justify-center">
				{lessons.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada pelajaran tersedia saat ini.
					</p>
				) : (
					<LessonTable lesson={lessons} />
				)}
			</section>

			{/* Section 3 */}
			<section className="flex justify-center">
				<BackButton />
			</section>

			{/* Hidden Components */}
			<ResetLoading />
			<LessonEditForm />
		</main>
	);
}
