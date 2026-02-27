import { Button } from "@/components/ui/button";
import { useToggleFreeMizajCode } from "../../api/mutations";

interface ToggleCodeButtonProps {
	code: string;
	isActive: boolean;
}

export function ToggleCodeButton({ code, isActive }: ToggleCodeButtonProps) {
	const { mutate: toggleCode, isPending } = useToggleFreeMizajCode();

	const handleToggle = () => {
		toggleCode({ code });
	};

	return (
		<Button
			size="sm"
			type="button"
			variant={isActive ? "outline" : "default"}
			disabled={isPending}
			onClick={handleToggle}
		>
			{isPending ? "Memproses..." : isActive ? "Nonaktifkan" : "Aktifkan"}
		</Button>
	);
}
