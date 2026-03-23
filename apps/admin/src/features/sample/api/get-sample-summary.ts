import type { SampleSummary } from "../types/sample-summary";

export const getSampleSummary = (): SampleSummary => ({
	title: "Feature Template Admin",
	description: "Template struktur fitur admin sudah siap dipakai.",
	updatedAt: new Date().toISOString(),
});
