import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(settings)/affiliate/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Affiliate</h1>
			<p className="mt-1 text-sm text-gray-500">
				Program affiliate untuk menawarkan keuntungan kepada pengguna yang
				mendaftar melalui link affiliate.
			</p>
		</>
	);
}
