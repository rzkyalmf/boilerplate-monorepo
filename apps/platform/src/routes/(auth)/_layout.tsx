import { createFileRoute, Outlet } from "@tanstack/react-router";
import { redirectIfAuthenticated } from "@/features/auth/api/protectPath";

export const Route = createFileRoute("/(auth)/_layout")({
	beforeLoad: () => redirectIfAuthenticated(),
	component: LayoutComponent,
});

function LayoutComponent() {
	return (
		<main className="auth-layout">
			<div className="auth-layout-main">
				<img
					src="/favicon.ico"
					alt="logo"
					className="w-28 h-28 object-contain mb-8"
				/>
				<section className="auth-card">
					<Outlet />
				</section>
			</div>

			<p className="text-gray-600 text-sm mt-8 mb-4 text-center">
				Copyright © {new Date().getFullYear()} ITHBI. All Rights Reserved.
			</p>
		</main>
	);
}
