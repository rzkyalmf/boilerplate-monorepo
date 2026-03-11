import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useResetPassword } from "@/features/auth/api/mutations";

export const Route = createFileRoute(
	"/(auth)/_layout/forgot-password/verify/reset/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { location } = useRouterState();
	const token = new URLSearchParams(location.search).get("token") ?? "";
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const { mutate: resetPassword, isPending } = useResetPassword();

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		setErrorMessage(null);

		if (!token) return;
		if (!password || !confirmPassword) return;
		if (password !== confirmPassword) {
			setErrorMessage("Password tidak sama");
			return;
		}

		resetPassword({ token, password });
	};

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">
						Ganti Password
					</h1>
					<p className="text-gray-600">Masukan password baru anda</p>
				</div>
			</section>

			<section className="auth-body">
				<form onSubmit={handleSubmit} className="space-y-2">
					<div className="relative">
						<Lock
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10"
							name="password"
							placeholder="Password Baru"
							type={showPassword ? "text" : "password"}
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
						<button
							type="button"
							onClick={() => setShowPassword((prev) => !prev)}
							className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 hover:text-gray-600"
							tabIndex={-1}
						>
							{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
						</button>
					</div>

					<div className="relative">
						<LockKeyhole
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10"
							name="confirmPassword"
							placeholder="Konfirmasi Password Baru"
							type={showConfirmPassword ? "text" : "password"}
							value={confirmPassword}
							onChange={(event) => setConfirmPassword(event.target.value)}
						/>
						<button
							type="button"
							onClick={() => setShowConfirmPassword((prev) => !prev)}
							className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 hover:text-gray-600"
							tabIndex={-1}
						>
							{showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
						</button>
					</div>

					<Button
						className="w-full"
						disabled={isPending || !password || !confirmPassword || !token}
					>
						{isPending ? "Sedang mereset..." : "Reset Password"}
					</Button>

					{errorMessage && (
						<p className="text-red-500 text-sm font-light">{errorMessage}</p>
					)}
				</form>
			</section>
		</>
	);
}
