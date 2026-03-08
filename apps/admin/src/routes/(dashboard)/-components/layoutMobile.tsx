import { Button } from "@ithbi/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Menu, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useMe } from "@/features/auth/api/queries";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { type AdminNavSection, adminNavSections } from "@/types/admin-nav";

type LayoutMobileProps = {
	children: ReactNode;
};

export function LayoutMobile({ children }: LayoutMobileProps) {
	const { location } = useRouterState();
	const [openTitle, setOpenTitle] = useState<AdminNavSection["title"] | null>(
		null,
	);
	const [openAccount, setOpenAccount] = useState(false);

	const { data } = useMe();
	const me = data?.data;
	const displayName = me?.name ?? "Nama Admin";
	const displayEmail = me?.email ?? "admin@example.com";

	const activeSection = adminNavSections.find(
		(section) => section.title === openTitle,
	);

	const activeList = activeSection?.items ?? [];
	const menuTitle = activeSection?.title ?? "";

	return (
		<div className="dashboard-mobile-layout">
			<header className="dashboard-mobile-header">
				<div className="dashboard-mobile-header-logo">
					<img
						src="/favicon.ico"
						alt="logo"
						className="h-12 w-12 object-contain"
					/>
				</div>

				<div className="relative">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						className="dashboard-mobile-header-menu-button"
						onClick={() => setOpenAccount((prev) => !prev)}
					>
						<Menu className="h-5 w-5" />
					</Button>

					{openAccount && (
						<div className="dashboard-mobile-header-account">
							<p className="dashboard-mobile-header-account-name">
								{displayName}
							</p>
							<p className="dashboard-mobile-header-account-email">
								{displayEmail}
							</p>

							<LogoutButton className="dashboard-mobile-header-account-logout" />
						</div>
					)}
				</div>
			</header>

			<main className="dashboard-mobile-content">
				<section className="dashboard-mobile-content-inner">{children}</section>
			</main>

			{openTitle && (
				<button
					type="button"
					className="dashboard-mobile-drawer-overlay"
					aria-label="Tutup menu"
					onClick={() => setOpenTitle(null)}
				/>
			)}

			<div
				className={
					openTitle ? "dashboard-mobile-drawer open" : "dashboard-mobile-drawer"
				}
			>
				<div className="dashboard-mobile-drawer-header">
					<p className="dashboard-mobile-drawer-title">{menuTitle}</p>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="dashboard-mobile-drawer-close"
						onClick={() => setOpenTitle(null)}
					>
						<X className="h-4 w-4" />
					</Button>
				</div>

				<div className="dashboard-mobile-drawer-list">
					{activeList.map((item) => {
						const isActive =
							location.pathname === item.to ||
							location.pathname === `/dashboard${item.to}` ||
							(item.to !== "/" &&
								(location.pathname.startsWith(`${item.to}/`) ||
									location.pathname.startsWith(`/dashboard${item.to}/`)));
						const Icon = item.icon;

						return (
							<Link
								key={`${menuTitle}-${item.to}`}
								to={item.to as never}
								className={
									isActive
										? "dashboard-mobile-link active"
										: "dashboard-mobile-link"
								}
								onClick={() => setOpenTitle(null)}
							>
								<Icon className="h-4 w-4" />
								<span>{item.label}</span>
							</Link>
						);
					})}
				</div>
			</div>

			<nav className="dashboard-mobile-bottom-bar">
				{adminNavSections.map((section) => {
					const Icon = section.items[0]?.icon ?? Home;
					const isActive = openTitle === section.title;

					return (
						<button
							key={section.title}
							type="button"
							className={
								isActive
									? "dashboard-mobile-tab active"
									: "dashboard-mobile-tab"
							}
							onClick={() =>
								setOpenTitle((prev) =>
									prev === section.title ? null : section.title,
								)
							}
						>
							<Icon className="dashboard-mobile-tab-icon" />
							<span className="dashboard-mobile-tab-label">
								{section.title}
							</span>
						</button>
					);
				})}
			</nav>
		</div>
	);
}
