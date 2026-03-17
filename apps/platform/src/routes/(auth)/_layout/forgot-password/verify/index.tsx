import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { useVerifyForgotPassword } from "@/features/auth/api/mutations";
import { useAdminWhatsappLink } from "@/features/content/api/use-admin-whatsapp-link";

export const Route = createFileRoute("/(auth)/_layout/forgot-password/verify/")(
	{
		component: RouteComponent,
	},
);

function RouteComponent() {
	const { location } = useRouterState();
	const token = new URLSearchParams(location.search).get("token") ?? "";
	const [code, setCode] = useState("");
	const { mutate: verifyCode, isPending } = useVerifyForgotPassword();
	const adminWhatsappLink = useAdminWhatsappLink(
		"Halo Admin, saya [masukkan email anda] mengalami kendala tidak menerima kode OTP di halaman verifikasi lupa password (" +
			window.location.href +
			")",
	);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!token || !code) return;
		verifyCode(
			{ token, code },
			{
				onSuccess: (nextToken) => {
					if (!nextToken) return;
					window.location.href = `/forgot-password/verify/reset?token=${nextToken}`;
				},
			},
		);
	};

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">
						OTP Lupa Password
					</h1>
					<p className="text-gray-600">Cek email anda untuk kode verifikasi</p>
				</div>
			</section>

			<section className="auth-body">
				<form onSubmit={handleSubmit} className="space-y-2">
					<div className="relative">
						<KeyRound
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11"
							name="code"
							maxLength={6}
							placeholder="Kode OTP"
							value={code}
							onChange={(event) => setCode(event.target.value)}
						/>
					</div>
					<Button className="w-full" disabled={isPending || !code || !token}>
						{isPending ? "Sedang memverifikasi..." : "Verifikasi"}
					</Button>
				</form>
			</section>

			<section className="auth-footer">
				<p className="font-light tracking-normal text-gray-500">
					Belum menerima kode ?{" "}
					<a
						href={adminWhatsappLink}
						target="_blank"
						rel="noopener noreferrer"
						className="font-normal hover:text-emerald-600 cursor-pointer"
					>
						Hubungi Admin
					</a>
				</p>
			</section>
		</>
	);
}
