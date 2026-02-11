import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/herbal-store/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Toko Herbal</h1>
			<p className="mt-1 text-sm text-gray-500">
				Belanja produk herbal rekomendasi praktisi.
			</p>
		</>
	);
}
