export const formatDate = (
	date: string | Date | number,
	options: Intl.DateTimeFormatOptions = {
		day: "numeric",
		month: "long",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	},
) => {
	const d = new Date(date);
	return new Intl.DateTimeFormat("id-ID", options).format(d);
};

export const formatTime = (
	date: string | Date | number,
	options: Intl.DateTimeFormatOptions = {
		hour: "2-digit",
		minute: "2-digit",
	},
) => {
	const d = new Date(date);
	return new Intl.DateTimeFormat("id-ID", options).format(d);
};
