import { Badge } from "@ithbi/ui/badge";
import { BackButton } from "@/components/layout/back-button";
import { ResetLoading } from "@/components/loading/reset-loading";

import {
	checkExamSubmission,
	getAllQuestionByExamId,
	getOneExamByChapterSlug,
} from "../../../data";
import { QuestionCardUser } from "./question-card-user";

type Params = Promise<{
	classPremiumSlug: string;
	chapterSlug: string;
	index: string;
}>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const exam = await getOneExamByChapterSlug(params.chapterSlug);

	// Check if user already submitted this exam
	const submission = exam ? await checkExamSubmission(exam.id) : null;

	// Only fetch questions if user hasn't submitted yet
	const questions =
		!submission && exam ? await getAllQuestionByExamId(exam.id) : [];

	return (
		<main className="max-w-full mx-auto py-24 space-y-14 rounded-xl">
			{/* Section 1 */}
			<section className="text-center flex items-center flex-col justify-center gap-5">
				{!exam ? (
					<h2 className="text-center text-gray-500">Pertanyaan belum ada.</h2>
				) : (
					<>
						<Badge className="text-sm font-medium">
							{`Ujian Ke-${String(exam.chapterIndex + 1)}`}
						</Badge>
						<h3 className="w-1/2 mx-auto">{exam.chapterTitle}</h3>
					</>
				)}
			</section>

			{/* Section 2 */}
			<section className="flex items-center justify-center">
				{questions.length === 0 || !exam ? (
					<p className="text-center text-gray-500">
						Tidak ada pertanyaan tersedia saat ini.
					</p>
				) : (
					<QuestionCardUser
						question={questions}
						examId={exam.id}
						classPremiumSlug={params.classPremiumSlug}
						chapterSlug={params.chapterSlug}
					/>
				)}
			</section>

			{/* Divider */}
			<section className="relative">
				<div className="absolute inset-0 flex items-center">
					<div className="w-full border-t border-gray-300" />
				</div>
				<div className="relative flex justify-center text-sm font-light">
					<span className="bg-white px-2 text-gray-300">Atau</span>
				</div>
			</section>

			{/* Back Button */}
			<section className="flex items-center justify-center">
				<BackButton />
			</section>

			{/* Context Jotai */}
			<ResetLoading />
		</main>
	);
}
