import {
	useChapters,
	usePremiumClass,
	useQnaThreads,
	useUserRanking,
} from "@/features/course/api/queries";
import { ClassDetailTabs } from "@/features/course/components/detail/ClassDetailTabs";
import "@/styles/course-layout.css";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/main-class/$slug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams();

	// 1. Fetch Class Detail
	const { data: premiumClass, isLoading: isClassLoading } =
		usePremiumClass(slug);

	// 2. Fetch Chapters (bisa paralel dengan class detail karena pakai slug)
	const { data: chapters, isLoading: isChaptersLoading } = useChapters(slug);

	// 3. Fetch dependent data (Ranking & QnA butuh ID)
	const classId = premiumClass?.id;
	const { data: rankings, isLoading: isRankingsLoading } = useUserRanking(
		classId ?? "",
	);
	const { data: qnaThreads, isLoading: isQnaLoading } = useQnaThreads(
		classId ?? "",
	);

	const isLoading = isClassLoading || isChaptersLoading; // Prioritize main content loading

	if (isLoading) {
		return (
			<div className="course-loading">
				<div className="course-spinner" />
			</div>
		);
	}

	if (!premiumClass) {
		return (
			<div className="course-not-found">
				<h2 className="course-not-found-title">Kelas tidak ditemukan</h2>
				<p className="course-not-found-desc">
					Mungkin URL salah atau kelas telah dihapus.
				</p>
				<Link to="/main-class" className="course-not-found-link">
					<ChevronLeft className="w-4 h-4 mr-1" />
					Kembali ke Daftar Kelas
				</Link>
			</div>
		);
	}

	return (
		<main className="course-detail-container">
			{/* Header */}
			<section className="course-detail-header">
				<h1 className="course-detail-title">{premiumClass.title}</h1>
				{premiumClass.level && (
					<div className="course-level-badge">{premiumClass.level}</div>
				)}
			</section>

			{/* Content Tabs */}
			<section className="course-content-tabs">
				<ClassDetailTabs
					slug={slug}
					premiumClass={premiumClass}
					chapters={chapters}
					rankings={rankings}
					qnaThreads={qnaThreads}
					isLoadingRankings={isRankingsLoading}
					isLoadingQna={isQnaLoading}
					basePath="main-class"
				/>
			</section>

			{/* Footer Action */}
			<section className="course-footer-action">
				<Link to="/main-class" className="course-back-btn">
					<ChevronLeft className="w-4 h-4" />
					Kembali ke Daftar Kelas
				</Link>
			</section>
		</main>
	);
}
