import { ChevronLeft } from "lucide-react";

import { ResetLoading } from "@/components/loading/reset-loading";
import { SmartLink } from "@/components/loading/smart-link";

import {
	checkExamSubmission,
	getAllChaptersBySlug,
	getOneExamByChapterSlug,
	getOnePremiumClass,
} from "../../data";
import { ExamDetailCard } from "./exam-detail-card";

type Params = Promise<{
	classPremiumSlug: string;
	chapterSlug: string;
}>;

interface PageProps {
	params: Params;
}

export default async function Page(props: PageProps) {
	const params = await props.params;
	const exam = await getOneExamByChapterSlug(params.chapterSlug);
	const premiumClass = await getOnePremiumClass(params.classPremiumSlug);
	const chapters = await getAllChaptersBySlug(params.classPremiumSlug);

	// Check if user already submitted this exam
	const submission = exam ? await checkExamSubmission(exam.id) : null;

	// Find current chapter and get first lesson slug for navigation
	const currentChapter = chapters.find((ch) => ch.slug === params.chapterSlug);
	const firstLessonSlug = currentChapter?.lessons.sort(
		(a, b) => a.index - b.index,
	)[0]?.slug;
	const basePath =
		premiumClass?.typeClass === "Praktikum" ? "kelas-praktikum" : "kelas-utama";
	const backUrl = firstLessonSlug
		? `/${basePath}/${params.classPremiumSlug}/${params.chapterSlug}/${firstLessonSlug}`
		: `/${basePath}/${params.classPremiumSlug}`;

	return (
		<main className="space-y-10 py-10">
			{/* Heading */}
			<section className="text-center">
				<h4 className="text-xl font-semibold">
					Ujian Kelas {premiumClass?.typeClass}
				</h4>
				<p className="text-gray-600">
					{premiumClass?.level && premiumClass.level !== "-"
						? `${premiumClass.title} - ${premiumClass.level}`
						: premiumClass?.title}
				</p>
			</section>

			{/* Exam Card */}
			<section>
				{!exam ? (
					<h2 className="text-center text-gray-500">Ujian belum tersedia.</h2>
				) : (
					<section className="flex justify-center">
						<ExamDetailCard
							data={exam}
							premiumClassSlug={params.classPremiumSlug}
							submission={submission?.data ?? null}
						/>
					</section>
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

			{/* CTA */}
			<section className="flex items-center justify-center">
				<SmartLink
					href={backUrl}
					className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:text-gray-700 transition-colors"
				>
					<ChevronLeft className="w-4 h-4" />
					Kembali ke Pelajaran
				</SmartLink>
			</section>

			{/* Context Jotai */}
			<ResetLoading />
		</main>
	);
}
