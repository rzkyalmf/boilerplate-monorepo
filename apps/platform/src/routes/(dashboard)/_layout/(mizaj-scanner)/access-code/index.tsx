import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/access-code/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<h1 className="text-lg font-semibold tracking-tight">Kode Akses</h1>
			<p className="mt-1 text-sm text-gray-500">
				Kelola dan lihat kode akses akun Anda.
			</p>
		</>
	);
}
