import { Button, Input } from "@ithbi/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleX, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { type ChangeEvent, useState } from "react";

export const Route = createFileRoute("/(auth)/_layout/login/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	function handleSubmitForm(event: React.FormEvent) {
		event.preventDefault();
	}

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">Masuk Admin</h1>
					<p className="text-gray-600">Masuk untuk mengelola aplikasi.</p>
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
				<form onSubmit={handleSubmitForm} className="space-y-3">
					<div className="relative">
						<Mail
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-3 h-11 text-sm text-gray-700 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
							name="email"
							placeholder="Email"
							value={email}
							onChange={(event: ChangeEvent<HTMLInputElement>) =>
								setEmail(event.target.value)
							}
						/>
					</div>

					<div className="relative">
						<Lock
							className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transform text-gray-400"
							size={20}
						/>
						<Input
							className="pl-11 pr-10 h-11 text-sm text-gray-700 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
							name="password"
							placeholder="Password"
							type={showPassword ? "text" : "password"}
							value={password}
							onChange={(event: ChangeEvent<HTMLInputElement>) =>
								setPassword(event.target.value)
							}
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
						className="w-full h-11"
						disabled={!email || !password}
					>
						Masuk
					</Button>

					<div>
						<a
							href="/lupa-password"
							className="block text-gray-500 hover:text-emerald-600 font-light"
						>
							Lupa Password?
						</a>
					</div>
				</form>
			</section>
		</>
	);
}
