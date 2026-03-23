import { createFileRoute } from "@tanstack/react-router";
import { getSampleSummary, SampleSummaryCard } from "../../features/sample";

export const Route = createFileRoute("/playground/" as never)({
	component: RouteComponent,
});

function RouteComponent() {
	const summary = getSampleSummary();

	return (
		<main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6">
			<section className="w-full rounded-xl border border-gray-200 p-6">
				<h1 className="text-2xl font-semibold text-gray-900">
					Playground Platform
				</h1>
				<p className="mt-2 text-sm text-gray-600">
					Halaman sandbox untuk mencoba alur dan komponen baru.
				</p>
				<SampleSummaryCard summary={summary} />
			</section>
		</main>
	);
}
