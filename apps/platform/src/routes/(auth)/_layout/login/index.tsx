import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleX, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useLogin } from "@/features/auth/api/mutations";

export const Route = createFileRoute("/(auth)/_layout/login/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	const submitLogin = useLogin();

	function handleSubmitForm(event: React.FormEvent) {
		event.preventDefault();
		submitLogin.mutate({ email, password });
	}

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">Masuk</h1>
					<p className="text-gray-600">Masuk ke akun kamu!</p>
				</div>

				<div>
					<a href="https://ithbi.com" className="block">
						<CircleX
							size={23}
							strokeWidth={1.4}
							className="text-gray-400 hover:text-emerald-400"
						/>
					</a>
				</div>
			</section>

			<section className="auth-body">
				<form onSubmit={handleSubmitForm} className="space-y-2">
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

					<div className="relative">
						<Lock
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10 "
							name="password"
							placeholder="Password"
							type={showPassword ? "text" : "password"}
							value={password}
							onChange={(event) => setPassword(event.target.value)}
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

					<Button
						type="submit"
						className="w-full"
						disabled={!email || !password}
					>
						{submitLogin.isPending ? "Sedang masuk..." : "Masuk"}
					</Button>

					<div>
						<a
							href="/forgot-password"
							className="block text-gray-500 hover:text-emerald-600 font-light"
						>
							Lupa Password?
						</a>
					</div>
				</form>

				{submitLogin.isError && (
					<p className="text-red-500 text-sm font-light">
						{submitLogin.error?.message}
					</p>
				)}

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
					Belum punya akun ?{" "}
					<Link to="/register" className="font-normal hover:text-emerald-600">
						Daftar
					</Link>
				</p>
			</section>
		</>
	);
}
