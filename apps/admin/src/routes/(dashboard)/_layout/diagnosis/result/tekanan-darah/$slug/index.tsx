import { createFileRoute } from "@tanstack/react-router";
import { useTensiResultDetail } from "@/features/diagnosis/api/queries";
import { TensiResultDetail } from "@/features/diagnosis/TensiResultDetail";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/result/tekanan-darah/$slug/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams() as { slug: string };
	const { data, isLoading } = useTensiResultDetail(slug);

	return (
		<TensiResultDetail
			result={data}
			isLoading={isLoading}
			backHref="/diagnosis/result/tekanan-darah"
		/>
	);
}
