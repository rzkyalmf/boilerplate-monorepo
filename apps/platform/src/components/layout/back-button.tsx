import { Button } from "@ithbi/ui/button";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const BackButton = () => {
	const router = useRouter();

	return (
		<Button
			variant="ghost"
			className="gap-2"
			onClick={() => {
				router.history.back();
			}}
		>
			<ArrowLeft className="w-4 h-4" />
			Kembali
		</Button>
	);
};
