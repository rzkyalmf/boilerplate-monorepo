import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useForgotPassword } from "@/features/auth/api/mutations";

export const Route = createFileRoute("/(auth)/_layout/forgot-password/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [email, setEmail] = useState("");
	const { mutate: forgotPassword, isPending } = useForgotPassword();

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!email) return;
		forgotPassword(
			{ email },
			{
				onSuccess: (token) => {
					if (!token) return;
					window.location.href = `/forgot-password/verify?token=${token}`;
				},
			},
		);
	};

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">
						Lupa Password
					</h1>
					<p className="text-gray-600">Masukkan email anda</p>
				</div>
			</section>

			<section className="auth-body">
				<form onSubmit={handleSubmit} className="space-y-2">
					<div className="relative">
						<Mail
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11"
							name="email"
							placeholder="Email"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
						/>
					</div>
					<Button className="w-full" disabled={isPending || !email}>
						{isPending ? "Sedang proses..." : "Reset Password"}
					</Button>
				</form>
			</section>

			<section className="auth-footer">
				<p className="font-light tracking-normal text-gray-500">
					Kembali ke Login ?{" "}
					<Link to="/login" className="font-normal hover:text-emerald-600">
						Klik Disini!
					</Link>
				</p>
			</section>
		</>
	);
}
