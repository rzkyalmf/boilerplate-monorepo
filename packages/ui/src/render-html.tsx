import parse from "html-react-parser";

export function RenderHtml({ content }: { content: string | null }) {
	if (!content) return null;
	return (
		<div className="prose prose-sm max-w-none text-muted-foreground prose-headings:font-semibold prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary hover:prose-a:underline">
			{parse(content)}
		</div>
	);
}

export const stripHtml = (value: string) =>
	value
		.replace(/<[^>]+>/g, "")
		.replace(/\s+/g, " ")
		.trim();
