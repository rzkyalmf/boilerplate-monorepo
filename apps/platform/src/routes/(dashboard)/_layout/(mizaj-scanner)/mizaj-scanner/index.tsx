import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/(dashboard)/_layout/(mizaj-scanner)/mizaj-scanner/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>
			Hello "/(dashboard)/_layout/(mizaj-scanner)/mizaj-analisis-scanner/"!
		</div>
	);
}
