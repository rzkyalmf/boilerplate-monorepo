import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleX, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";
import { useRegister } from "@/features/auth/api/mutations";

export const Route = createFileRoute("/(auth)/_layout/register/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [showPassword, setShowPassword] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [phoneNumber, setPhoneNumber] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const { mutate: register, isPending } = useRegister();

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setErrorMessage(null);

		if (!name || !email || !phoneNumber || !password || !confirmPassword) {
			setErrorMessage("Lengkapi semua field terlebih dahulu");
			return;
		}

		if (password !== confirmPassword) {
			setErrorMessage("Password tidak sama");
			return;
		}

		register(
			{
				name,
				email,
				phoneNumber,
				password,
			},
			{
				onSuccess: (token) => {
					if (!token) return;
					window.location.href = `/register/verify?token=${token}`;
				},
			},
		);
	};

	return (
		<>
			<section className="auth-header">
				<div>
					<h1 className="text-2xl font-semibold text-gray-700">Daftar</h1>
					<p className="text-gray-600">Buat akun ITHBI kamu!</p>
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
							value={name}
							onChange={(event) => setName(event.target.value)}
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
							value={email}
							onChange={(event) => setEmail(event.target.value)}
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
							value={phoneNumber}
							onChange={(event) => setPhoneNumber(event.target.value)}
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
							value={confirmPassword}
							onChange={(event) => setConfirmPassword(event.target.value)}
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isPending}
						isLoading={isPending}
					>
						{isPending ? "Sedang mendaftar..." : "Daftar"}
					</Button>
				</form>

				{errorMessage && (
					<p className="text-red-500 text-sm font-light">{errorMessage}</p>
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
					Sudah punya akun ?{" "}
					<Link to="/login" className="font-normal hover:text-emerald-600">
						Masuk
					</Link>
				</p>
			</section>
		</>
	);
}
