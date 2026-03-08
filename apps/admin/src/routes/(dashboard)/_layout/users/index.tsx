import { createFileRoute } from "@tanstack/react-router";
import { UsersSearchSection } from "@/features/users/components/UsersSearchSection";

export const Route = createFileRoute("/(dashboard)/_layout/users/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Users</h1>
				<p className="text-sm text-gray-500">
					Daftar user yang sudah terdaftar.
				</p>
			</header>

			<UsersSearchSection />
		</div>
	);
}
