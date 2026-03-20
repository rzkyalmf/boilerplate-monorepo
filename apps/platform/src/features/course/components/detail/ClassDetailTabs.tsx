import { ClassCertificateTab } from "@/features/certificate/components/ClassCertificateTab";
import type {
	ChapterDetail,
	PremiumClassDetail,
	QnaThread,
	UserRanking,
} from "../../api/queries";
import { ChapterAccordion } from "./ChapterAccordion";
import { ContentTabs } from "./ContentTabs";
import { QnaThreadList } from "./QnaThreadList";
import { RankingList } from "./RankingList";

interface ClassDetailTabsProps {
	slug: string;
	premiumClass?: PremiumClassDetail;
	chapters?: ChapterDetail[];
	rankings?: UserRanking[];
	qnaThreads?: QnaThread[];
	isLoadingRankings?: boolean;
	isLoadingQna?: boolean;
	basePath?: "main-class" | "practicum-class" | "additional-class";
}

export function ClassDetailTabs({
	slug,
	premiumClass,
	chapters,
	rankings,
	qnaThreads,
	isLoadingRankings,
	isLoadingQna,
	basePath = "main-class",
}: ClassDetailTabsProps) {
	return (
		<ContentTabs>
			{[
				{
					label: "Materi Belajar",
					content: (
						<div>
							{chapters && chapters.length > 0 ? (
								<ChapterAccordion
									chapters={chapters}
									classSlug={slug}
									basePath={basePath}
								/>
							) : (
								<div className="text-center py-12 text-slate-500">
									Belum ada materi di kelas ini.
								</div>
							)}
						</div>
					),
				},
				{
					label: "Peringkat",
					content: isLoadingRankings ? (
						<div className="py-8 text-center text-slate-400">
							Memuat peringkat...
						</div>
					) : (
						<RankingList rankings={rankings || []} />
					),
				},
				{
					label: "Diskusi QnA",
					content: isLoadingQna ? (
						<div className="py-8 text-center text-slate-400">
							Memuat diskusi...
						</div>
					) : (
						<QnaThreadList
							threads={qnaThreads || []}
							premiumClass={premiumClass}
						/>
					),
				},
				{
					label: "Sertifikat",
					content: (
						<ClassCertificateTab
							courseId={premiumClass?.id}
							courseTitle={premiumClass?.title}
						/>
					),
				},
			]}
		</ContentTabs>
	);
}
