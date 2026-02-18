import { useState } from "react";
import { cn } from "@/lib/utils";

interface TextWithNewlineSpacingProps {
	text: string;
	maxLength?: number;
	className?: string;
}

export function TextWithNewlineSpacing({
	text,
	maxLength = 150,
	className,
}: TextWithNewlineSpacingProps) {
	const [isExpanded, setIsExpanded] = useState(false);

	if (!text) return null;

	const shouldTruncate = text.length > maxLength;
	const displayText =
		shouldTruncate && !isExpanded ? `${text.slice(0, maxLength)}...` : text;

	return (
		<div className={cn("whitespace-pre-wrap break-words", className)}>
			{displayText}
			{shouldTruncate && (
				<button
					type="button"
					onClick={() => setIsExpanded(!isExpanded)}
					className="ml-1 text-sm font-medium text-emerald-600 hover:text-emerald-700 focus:outline-none"
				>
					{isExpanded ? "Sembunyikan" : "Selengkapnya"}
				</button>
			)}
		</div>
	);
}
