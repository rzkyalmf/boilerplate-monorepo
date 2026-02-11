export const truncateContent = (content: string, wordLimit = 100): string => {
	if (!content || typeof content !== "string") {
		return "";
	}

	const cleanContent = content.replace(/<[^>]*>/g, "").trim();

	if (cleanContent.length <= wordLimit) {
		return cleanContent;
	}

	return `${cleanContent.slice(0, wordLimit)}...`;
};
