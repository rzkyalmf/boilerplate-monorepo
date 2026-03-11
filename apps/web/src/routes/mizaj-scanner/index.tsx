import { Button } from "@ithbi/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@ithbi/ui/card";
import { Input } from "@ithbi/ui/input";
import { LandingBackground } from "@ithbi/ui/landing-background";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleX, KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { useVerifyAccessCode } from "@/features/mizaj-scanner/api/mutations";
import { redirectIfDiagnosisAuthenticated } from "@/features/mizaj-scanner/api/protectPath";

export const Route = createFileRoute("/mizaj-scanner/")({
	beforeLoad: async () => {
		await redirectIfDiagnosisAuthenticated();
	},
	component: AccessCodePage,
});

function AccessCodePage() {
	const [code, setCode] = useState("");
	const { mutate: verifyCode, isPending } = useVerifyAccessCode();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!code.trim()) return;
		verifyCode(code);
	};

	return (
		<LandingBackground>
			<div className="relative mx-auto w-full max-w-md">
				<Card className="rounded-3xl border border-emerald-100/80 bg-white/80 shadow-[0_20px_60px_-40px_rgba(15,118,110,0.4)] backdrop-blur relative">
					<Link
						to="/"
						className="animate-pulse absolute right-4 top-4 p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
					>
						<CircleX className="w-5 h-5" />
					</Link>
					<CardHeader className="space-y-3 text-center">
						<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100">
							<KeyRound className="h-7 w-7 text-emerald-600" />
						</div>
						<div className="space-y-1">
							<CardTitle className="text-xl font-semibold tracking-tight text-gray-900">
								Masuk dengan Kode Akses
							</CardTitle>
							<CardDescription className="text-sm text-gray-600">
								Masukkan kode Mizaj Scanner untuk memulai diagnosis.
							</CardDescription>
						</div>
					</CardHeader>
					<form onSubmit={handleSubmit}>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Input
									id="access-code"
									placeholder="*******"
									value={code}
									onChange={(e) => setCode(e.target.value.toUpperCase())}
									className="h-11 text-center text-base tracking-[0.3em] uppercase font-semibold"
									disabled={isPending}
									required
									autoComplete="one-time-code"
									inputMode="text"
									aria-label="Kode akses Mizaj"
								/>
								<p className="text-xs text-center text-gray-500">
									Gunakan kode yang dikirim oleh mentor atau admin.
								</p>
							</div>
						</CardContent>
						<CardFooter className="flex flex-col gap-3 pt-1 pb-8">
							<Button
								type="submit"
								className="w-full h-11 text-sm sm:text-base font-semibold shadow-lg shadow-emerald-500/20"
								disabled={isPending || !code.trim()}
							>
								{isPending ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Memverifikasi kode...
									</>
								) : (
									"Masuk & Mulai Diagnosis"
								)}
							</Button>
						</CardFooter>
					</form>
				</Card>

				<section className="pt-8 text-center">
					<p className="font-normal text-sm tracking-normal text-gray-500">
						Cari data diagnosis kamu ?{" "}
						<Link
							to="/search-diagnosis"
							className="font-medium text-emerald-600 hover:text-emerald-700 underline decoration-emerald-200 underline-offset-4"
						>
							Klik Disini!
						</Link>
					</p>
				</section>
			</div>
		</LandingBackground>
	);
}
