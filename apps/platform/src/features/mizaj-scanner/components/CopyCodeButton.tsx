import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface CopyCodeButtonProps {
	code: string;
}

export const CopyCodeButton = ({ code }: CopyCodeButtonProps) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(code);
			setCopied(true);
			setTimeout(() => setCopied(false), 1500);
		} catch (err) {
			console.error("Gagal menyalin kode:", err);
		}
	};

	return (
		<Button
			type="button"
			size="icon"
			variant="ghost"
			className="ml-1 h-8 w-8"
			aria-label="Salin kode"
			title="Salin kode"
			onClick={handleCopy}
		>
			{copied ? (
				<Check className="h-4 w-4 text-green-600" />
			) : (
				<Copy className="h-4 w-4" />
			)}
		</Button>
	);
};
