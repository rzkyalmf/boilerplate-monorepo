import { Button } from "@ithbi/ui/button";
import { LogOut } from "lucide-react";
import { useLogout } from "@/features/auth/api/mutations";

type LogoutButtonProps = {
	className?: string;
};

export function LogoutButton({ className }: LogoutButtonProps) {
	const logout = useLogout();

	return (
		<Button
			type="button"
			variant="outline"
			className={className}
			onClick={() => logout.mutate()}
			disabled={logout.isPending}
		>
			<span>{logout.isPending ? "Keluar..." : "Keluar"}</span>
			<LogOut className="h-4 w-4" />
		</Button>
	);
}
