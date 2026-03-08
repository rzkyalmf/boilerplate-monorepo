import {
	type ClassAccessData,
	useClassAccess,
} from "@/features/course/api/queries";
import { PremiumClassCard } from "@/features/course/components/PremiumClassCard";
import { RequestClassDialogButton } from "@/features/course/components/RequestClassDialogButton";
import "@/styles/course-layout.css";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(class)/practicum-class/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { data, isLoading } = useClassAccess();
	const classes: ClassAccessData = (data || []).filter(
		(item: ClassAccessData[number]) => item.typeClass === "Praktikum",
	);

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
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="course-title">Kelas Praktikum</h2>
						<p className="course-subtitle">
							Daftar kelas praktikum untuk mengasah keterampilan Anda secara
							langsung.
						</p>
					</div>
					<RequestClassDialogButton typeClass="Praktikum" />
				</div>
			</section>

			<section>
				{classes.length === 0 ? (
					<div className="course-empty-state">
						<div className="course-empty-icon">
							<span className="text-2xl">🧪</span>
						</div>
						<h3 className="course-empty-title">Belum ada kelas</h3>
						<p className="course-empty-desc">
							Anda belum memiliki akses ke kelas praktikum manapun saat ini.
						</p>
					</div>
				) : (
					<div className="course-grid">
						{classes.map((item: ClassAccessData[number]) => (
							<PremiumClassCard
								key={item.id}
								data={item}
								href={`/practicum-class/${item.slug}`}
							/>
						))}
					</div>
				)}
			</section>
		</main>
	);
}
