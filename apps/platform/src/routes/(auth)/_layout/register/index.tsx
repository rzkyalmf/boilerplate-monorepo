import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleX, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/(auth)/_layout/register/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [showPassword, setShowPassword] = useState(false);
	const [pending, setPending] = useState(false);

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setPending(true);
		setTimeout(() => {
			setPending(false);
		}, 800);
	};

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">Daftar</h1>
					<p className="text-gray-600">Buat akun ITHBI kamu!</p>
				</div>

				<div>
					<Link to="/" className="block">
						<CircleX
							size={23}
							strokeWidth={1.4}
							className="text-gray-400 hover:text-emerald-400"
						/>
					</Link>
				</div>
			</section>

			<section className="auth-body">
				<form onSubmit={handleSubmit} className="space-y-2">
					<div className="relative">
						<User
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 hover:shadow-yellow-200"
							name="fullName"
							placeholder="Nama lengkap"
						/>
					</div>

					<div className="relative">
						<Mail
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 hover:shadow-yellow-200"
							name="email"
							placeholder="Email"
							type="email"
						/>
					</div>

					<div className="relative">
						<Phone
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 hover:shadow-yellow-200"
							name="phone"
							placeholder="No. Telepon"
							type="tel"
						/>
					</div>

					<div className="relative">
						<Lock
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10 hover:shadow-yellow-200"
							name="password"
							placeholder="Password"
							type={showPassword ? "text" : "password"}
						/>
						<button
							type="button"
							onClick={() => setShowPassword((prev) => !prev)}
							className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-300 hover:text-gray-400"
							tabIndex={-1}
						>
							{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
						</button>
					</div>

					<div className="relative">
						<Lock
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10 hover:shadow-yellow-200"
							name="confirmPassword"
							placeholder="Konfirmasi password"
							type={showPassword ? "text" : "password"}
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={pending}
						isLoading={pending}
					>
						{pending ? "Sedang mendaftar..." : "Daftar"}
					</Button>
				</form>

				<div className="auth-separator">
					<div className="auth-separator-line-wrapper">
						<div className="auth-separator-line" />
					</div>
					<div className="auth-separator-text-wrapper">
						<span className="bg-white px-2 text-gray-300 text-sm font-light">
							Atau
						</span>
					</div>
				</div>
			</section>

			<section className="auth-footer">
				<p className="font-light tracking-normal text-gray-500">
					Sudah punya akun?{" "}
					<Link to="/login" className="font-normal hover:text-emerald-600">
						Masuk
					</Link>
				</p>
			</section>
		</>
	);
}
