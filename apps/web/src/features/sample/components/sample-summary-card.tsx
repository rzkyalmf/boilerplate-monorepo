import type { SampleSummary } from "../types/sample-summary";

type SampleSummaryCardProps = {
	summary: SampleSummary;
};

export function SampleSummaryCard({ summary }: SampleSummaryCardProps) {
	return (
		<article className="mt-4 rounded-lg border border-gray-200 bg-white p-4 text-left">
			<h2 className="text-base font-semibold text-gray-900">{summary.title}</h2>
			<p className="mt-1 text-sm text-gray-600">{summary.description}</p>
			<p className="mt-3 text-xs text-gray-500">
				Last update: {new Date(summary.updatedAt).toLocaleString("id-ID")}
			</p>
		</article>
	);
}
