import { type ClassValue, clsx } from "clsx";
import DOMPurify from "dompurify";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function sanitizeHTML(html: string): string {
	if (typeof window === "undefined") {
		// DOMPurify only works in the browser. Return the original string on the server.
		return html;
	}
	return DOMPurify.sanitize(html);
}
