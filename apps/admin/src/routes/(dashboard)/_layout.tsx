import {
	createFileRoute,
	Link,
	Outlet,
	useRouterState,
} from "@tanstack/react-router";
import { protectPath } from "@/features/auth/api/protectPath";
import { useMe } from "@/features/auth/api/queries";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { adminNavSections } from "@/types/admin-nav";
import { LayoutMobile } from "./-components/layoutMobile";

export const Route = createFileRoute("/(dashboard)/_layout")({
	beforeLoad: () => protectPath(),
	component: RouteComponent,
});

function RouteComponent() {
	const { location } = useRouterState();
	const { data: userRes } = useMe();
	const user = userRes?.data;

	const displayName = user?.name ?? "Admin";
	const displayEmail = user?.email ?? "admin@example.com";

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
												location.pathname === `/dashboard${item.to}` ||
												(item.to !== "/" &&
													(location.pathname.startsWith(`${item.to}/`) ||
														location.pathname.startsWith(
															`/dashboard${item.to}/`,
														)));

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

						<div className="dashboard-sidebar-footer">
							<div className="text-center">
								<div className="h-12 w-12 mx-auto my-3 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
									{displayName.charAt(0).toUpperCase()}
								</div>
								<p className="text-sm font-semibold text-gray-800">
									{displayName}
								</p>
								<p className="text-xs text-gray-500">{displayEmail}</p>
							</div>

							<LogoutButton className="w-full justify-between gap-2 text-gray-700" />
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
				<LayoutMobile>
					<Outlet />
				</LayoutMobile>
			</div>
		</main>
	);
}
