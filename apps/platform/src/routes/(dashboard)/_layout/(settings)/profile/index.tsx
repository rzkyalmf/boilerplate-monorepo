import { createFileRoute } from "@tanstack/react-router";
import { ProfileContent } from "./-components/ProfileContent";
import { ProfileError } from "./-components/ProfileError";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(settings)/profile/",
)({
	component: RouteComponent,
	errorComponent: ({ error, reset }) => (
		<ProfileError error={error as Error} reset={reset} />
	),
});

function RouteComponent() {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold tracking-tight text-gray-900">
					Profil Saya
				</h1>
				<p className="mt-1 text-sm text-gray-500">
					Kelola informasi akun dan preferensi Anda di sini.
				</p>
			</div>

			<ProfileContent />
		</div>
	);
}
