import parse from "html-react-parser";

interface RenderHTMLProps {
	content: string | null;
}

export const RenderHTML = ({ content }: RenderHTMLProps) => {
	if (!content) return null;
	return (
		<div className="prose prose-sm max-w-none text-muted-foreground prose-headings:font-semibold prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary hover:prose-a:underline">
			{parse(content)}
		</div>
	);
};
