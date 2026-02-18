import { useMyEbooks } from "@/features/ebook/api/queries";
import { EbookCard } from "@/features/ebook/components/EbookCard";
import "@/styles/course-layout.css";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { data: ebooks, isLoading } = useMyEbooks();

	const activeEbooks = (ebooks || []).filter((item) => item.isActive);

	if (isLoading) {
		return (
			<div className="course-loading">
				<div className="course-spinner" />
			</div>
		);
	}

	return (
		<main className="course-container">
			<section className="course-header">
				<h2 className="course-title">E-Book</h2>
				<p className="course-subtitle">
					Kumpulan materi belajar dalam bentuk e-book yang Anda miliki.
				</p>
			</section>

			<section>
				{activeEbooks.length === 0 ? (
					<div className="course-empty-state">
						<div className="course-empty-icon">
							<span className="text-2xl">📚</span>
						</div>
						<h3 className="course-empty-title">Belum ada E-Book</h3>
						<p className="course-empty-desc">
							Anda belum memiliki e-book manapun saat ini.
						</p>
					</div>
				) : (
					<div className="course-grid">
						{activeEbooks.map((ebook) => (
							<EbookCard key={ebook.id} ebook={ebook} />
						))}
					</div>
				)}
			</section>
		</main>
	);
}
