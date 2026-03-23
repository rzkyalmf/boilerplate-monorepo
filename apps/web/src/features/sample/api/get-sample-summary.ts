import type { SampleSummary } from "../types/sample-summary";

export const getSampleSummary = (): SampleSummary => ({
	title: "Feature Template Web",
	description:
		"Template struktur fitur web sudah siap untuk pengembangan lanjut.",
	updatedAt: new Date().toISOString(),
});
