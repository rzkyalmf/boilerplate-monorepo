import type { SampleSummary } from "../types/sample-summary";

export const getSampleSummary = (): SampleSummary => ({
	title: "Feature Template Platform",
	description:
		"Template struktur fitur platform siap dipakai untuk module baru.",
	updatedAt: new Date().toISOString(),
});
