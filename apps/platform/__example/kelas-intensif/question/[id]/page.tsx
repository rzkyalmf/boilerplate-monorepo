import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import { getOneChapter } from "../../chapter/[id]/data";
import { QuestionCardList } from "./(components)/card";
import { CreateQuestionButton } from "./(components)/create-button";
import { QuestionEditForm } from "./(components)/edit-form";
import { getAllQuestionByExamId } from "./data";

type Params = Promise<{ id: string }>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const chapter = await getOneChapter(params.id);
	const questions = await getAllQuestionByExamId(chapter?.examId ?? "");

	return (
		<main className="max-w-full mx-auto py-24 space-y-16 rounded-xl bg-white drop-shadow-md">
			{/* Section 1 */}
			<section className="text-center flex items-center flex-col justify-center gap-5">
				{!chapter ? (
					<h2 className="text-center text-gray-500">Pertanyaan belum ada.</h2>
				) : (
					<>
						<h2 className="w-1/2 mx-auto">{chapter.title}</h2>
						<CreateQuestionButton examId={chapter.examId} />
					</>
				)}
			</section>

			{/* Section 2 */}
			<section className="flex items-center justify-center">
				{questions.length === 0 ? (
					<p className="text-center text-gray-500">
						Tidak ada pertanyaan tersedia saat ini.
					</p>
				) : (
					<QuestionCardList question={questions} />
				)}
			</section>

			{/* Section 3 */}
			<section className="flex items-center justify-center">
				<BackButton />
			</section>

			{/* Context Jotai */}
			<ResetLoading />
			<QuestionEditForm />
		</main>
	);
}
