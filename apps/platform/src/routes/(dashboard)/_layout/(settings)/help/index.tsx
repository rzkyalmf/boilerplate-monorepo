import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/(settings)/help/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Pusat Bantuan</h1>
			<p className="mt-1 text-sm text-gray-500">
				Kami siap membantu Anda dengan berbagai pertanyaan dan masalah.
			</p>
		</>
	);
}
