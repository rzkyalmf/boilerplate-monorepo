import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">E-Book</h1>
			<p className="mt-1 text-sm text-gray-500">
				Kumpulan materi belajar dalam bentuk e-book.
			</p>
		</>
	);
}
