import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Brain, FlaskConical, Sparkles } from "lucide-react";
import { useAdminMe } from "@/features/auth/api/queries";

const DASHBOARD_TUTORIAL_VIDEO_URL =
	"https://www.youtube.com/embed/q7_aD5n1c7k";

export const Route = createFileRoute("/(dashboard)/_layout/")({
	component: App,
});

function App() {
	const { data } = useAdminMe();
	const me = data?.data;
	const displayName = me?.name ?? "Admin";
	const stats = me?.stats;
	const totalClasses = stats?.totalClasses ?? 0;
	const totalActiveUsers = stats?.totalActiveUsers ?? 0;
	const totalPatients = stats?.totalPatients ?? 0;
	const totalEbooks = stats?.totalEbooks ?? 0;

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
						<Link to="/courses" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<Sparkles className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{totalClasses}</p>
								<p className="home-dashboard-card-label">Total Kelas</p>
							</div>
						</Link>

						<Link to="/users" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<FlaskConical className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{totalActiveUsers}</p>
								<p className="home-dashboard-card-label">User Aktif</p>
							</div>
						</Link>

						<Link to="/diagnosis" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<Brain className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{totalPatients}</p>
								<p className="home-dashboard-card-label">Total Pasien Mizaj</p>
							</div>
						</Link>

						<Link to="/ebook" className="home-dashboard-card">
							<div className="home-dashboard-card-icon">
								<BookOpen className="h-5 w-5" />
							</div>
							<div className="home-dashboard-card-body">
								<p className="home-dashboard-card-value">{totalEbooks}</p>
								<p className="home-dashboard-card-label">Total E-Book</p>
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

						<div className="home-dashboard-video-thumbnail">
							<iframe
								src={DASHBOARD_TUTORIAL_VIDEO_URL}
								className="absolute inset-0 h-full w-full"
								frameBorder="0"
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								allowFullScreen
								title="Intro Dashboard & Mizaj Scanner"
							/>
						</div>
					</section>
				</aside>
			</div>
		</div>
	);
}
