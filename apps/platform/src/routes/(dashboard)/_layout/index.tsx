import { VideoPlayer } from "@ithbi/ui/video-player";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	BookOpen,
	Brain,
	FlaskConical,
	Sparkles,
	TrendingUp,
} from "lucide-react";
import { useMe } from "@/features/auth/api/queries";
import { useContentLink } from "@/features/content/api/queries";
import {
	type TopUser,
	useTopMizajUsers,
} from "@/features/mizaj-scanner/api/queries";

export const Route = createFileRoute("/(dashboard)/_layout/")({
	component: App,
});

function App() {
	const { data } = useMe();
	const { data: topUsers } = useTopMizajUsers();
	const me = data?.data;
	const displayName = me?.name ?? "-";
	const classCounts = me?.classCounts;
	const mainClassCount = classCounts?.mainClass ?? 0;
	const practicumClassCount = classCounts?.practicumClass ?? 0;
	const additionalClassCount = classCounts?.additionalClass ?? 0;
	const ebookCount = me?.ebookCount ?? 0;
	const patientCount = me?.patientCount ?? 0;
	const { data: dashboardVideo } = useContentLink("PLATFORM_GUIDE_VIDEO");
	const dashboardVideoUrl = dashboardVideo?.url ?? "";
	const topMizajUsers: TopUser[] = (topUsers ?? []).map((user) => ({
		name: user.name ?? "Unknown",
		count: user.count ?? 0,
	}));

	return (
		<div className="home-dashboard">
			<section className="home-dashboard-header">
				<h1 className="home-dashboard-title">
					Assalamu&apos;alaikum, {displayName}!
				</h1>
				<p className="home-dashboard-subtitle">
					Selamat datang di dashboard ITHBI. Semoga belajar Anda menyenangkan.
				</p>
			</section>

			<div className="home-dashboard-main">
				<div className="home-dashboard-main-content">
					<section className="home-dashboard-stats">
						<Link to="/main-class" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<Sparkles className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{mainClassCount}</p>
								<p className="home-dashboard-card-label">
									Kelas Utama Dimiliki
								</p>
							</div>
						</Link>

						<Link to="/practicum-class" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<FlaskConical className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">
									{practicumClassCount}
								</p>
								<p className="home-dashboard-card-label">
									Kelas Praktikum Dimiliki
								</p>
							</div>
						</Link>

						<Link to="/additional-class" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<Brain className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">
									{additionalClassCount}
								</p>
								<p className="home-dashboard-card-label">
									Kelas Tambahan Dimiliki
								</p>
							</div>
						</Link>

						<Link to="/ebook" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<BookOpen className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{ebookCount}</p>
								<p className="home-dashboard-card-label">
									Total E-Book Dimiliki
								</p>
							</div>
						</Link>

						<Link to="/history" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<TrendingUp className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{patientCount}</p>
								<p className="home-dashboard-card-label">Total Pasien</p>
							</div>
						</Link>
					</section>
				</div>

				<aside className="home-dashboard-sidebar">
					<section className="home-dashboard-panel">
						<div className="home-dashboard-panel-header">
							<div>
								<p className="home-dashboard-panel-title">
									Video panduan penggunaan
								</p>
								<p className="home-dashboard-panel-subtitle">
									Tonton langkah singkat panduan.
								</p>
							</div>
						</div>

						<VideoPlayer
							videoUrl={dashboardVideoUrl}
							title="Intro Dashboard ITHBI"
						/>
					</section>

					<section className="home-dashboard-panel">
						<div className="home-dashboard-panel-header">
							<div>
								<p className="home-dashboard-panel-title">
									Top praktisi Mizaj Scanner
								</p>
								<p className="home-dashboard-panel-subtitle">
									5 praktisi dengan jumlah pasien analisis terbanyak.
								</p>
							</div>
							<TrendingUp className="h-4 w-4 text-emerald-500" />
						</div>

						<div className="home-dashboard-user-list">
							{topMizajUsers.map((user, index) => (
								<div key={user.name} className="home-dashboard-user-item">
									<div className="home-dashboard-user-info">
										<div className="home-dashboard-user-rank">{index + 1}</div>
										<div>
											<p className="home-dashboard-user-name">{user.name}</p>
											<p className="home-dashboard-user-count">
												{user.count} pasien dianalisis
											</p>
										</div>
									</div>
									<p className="home-dashboard-user-score">{user.count}</p>
								</div>
							))}
						</div>
					</section>
				</aside>
			</div>
		</div>
	);
}
