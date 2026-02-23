import { useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";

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
