export function formatRelativeOrAbsolute(
	date: Date,
	maxHoursBeforeAbsolute = 24,
): string {
	const now = new Date();
	const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (diffInSeconds < 60) {
		return "Baru saja";
	}

	const diffInMinutes = Math.floor(diffInSeconds / 60);
	if (diffInMinutes < 60) {
		return `${diffInMinutes} menit yang lalu`;
	}

	const diffInHours = Math.floor(diffInMinutes / 60);
	if (diffInHours < maxHoursBeforeAbsolute) {
		return `${diffInHours} jam yang lalu`;
	}

	return date.toLocaleString("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}
