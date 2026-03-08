import {
	createFileRoute,
	Link,
	Outlet,
	useRouterState,
} from "@tanstack/react-router";
import { adminNavSections } from "@/types/admin-nav";

export const Route = createFileRoute("/(dashboard)/_layout")({
	component: RouteComponent,
});

function RouteComponent() {
	const { location } = useRouterState();

	return (
		<main>
			<div className="hidden md:block">
				<div className="dashboard-main">
					<aside className="dashboard-sidebar">
						<div className="dashboard-sidebar-logo">
							<img
								src="/favicon.ico"
								alt="logo"
								className="h-19 w-19 object-contain"
							/>
						</div>

						<nav className="dashboard-sidebar-nav">
							{adminNavSections.map((section) => (
								<div key={section.title} className="space-y-1 pb-4">
									<small className="px-3 text-gray-400">{section.title}</small>

									<div className="space-y-1 pt-1">
										{section.items.map((item) => {
											const isActive =
												location.pathname === item.to ||
												(item.to !== "/" &&
													location.pathname.startsWith(`${item.to}/`));

											const Icon = item.icon;

											return (
												<Link
													key={`${section.title}-${item.to}`}
													to={item.to as never}
													className={[
														"flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus:outline-none",
														isActive
															? "bg-emerald-50 text-emerald-700"
															: "text-gray-600 hover:bg-gray-50 hover:text-emerald-700",
													].join(" ")}
												>
													<Icon className="h-4 w-4" />
													<span>{item.label}</span>
												</Link>
											);
										})}
									</div>
								</div>
							))}
						</nav>

						<div className="dashboard-sidebar-footer text-center text-xs text-gray-500">
							Admin Console
						</div>
					</aside>

					<main className="dashboard-content">
						<section className="dashboard-content-inner">
							<Outlet />
						</section>
					</main>
				</div>
			</div>

			<div className="md:hidden">
				<div className="min-h-screen bg-muted p-4">
					<div className="mb-4 flex items-center justify-between">
						<img
							src="/favicon.ico"
							alt="logo"
							className="h-10 w-10 object-contain"
						/>
						<span className="text-sm font-semibold text-gray-700">
							Admin Console
						</span>
					</div>

					<nav className="mb-4 grid grid-cols-2 gap-2">
						{adminNavSections.flatMap((section) =>
							section.items.map((item) => {
								const isActive =
									location.pathname === item.to ||
									(item.to !== "/" &&
										location.pathname.startsWith(`${item.to}/`));
								const Icon = item.icon;

								return (
									<Link
										key={`mobile-${item.to}`}
										to={item.to as never}
										className={[
											"flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
											isActive
												? "border-emerald-200 bg-emerald-50 text-emerald-700"
												: "border-gray-200 bg-white text-gray-600",
										].join(" ")}
									>
										<Icon className="h-4 w-4" />
										<span>{item.label}</span>
									</Link>
								);
							}),
						)}
					</nav>

					<section className="rounded-lg bg-white p-4 shadow-sm">
						<Outlet />
					</section>
				</div>
			</div>
		</main>
	);
}
