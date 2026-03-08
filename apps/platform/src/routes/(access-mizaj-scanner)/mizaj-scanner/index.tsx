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
import { createFileRoute, Link } from "@tanstack/react-router";
import { KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { useVerifyAccessCode } from "@/features/free-mizaj/api/mutations";
import { redirectIfDiagnosisAuthenticated } from "@/features/free-mizaj/api/protectPath";

export const Route = createFileRoute("/(access-mizaj-scanner)/mizaj-scanner/")({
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
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
			<div className="w-full max-w-md">
				<Card className="rounded-2xl border border-border/60 bg-card shadow-sm">
					<CardHeader className="space-y-3 text-center">
						<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
							<KeyRound className="h-8 w-8 text-emerald-600" />
						</div>
						<div className="space-y-1">
							<CardTitle className="text-xl font-semibold tracking-tight">
								Masuk dengan Kode Akses
							</CardTitle>
							<CardDescription className="text-sm text-muted-foreground">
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
									className="h-11 text-center text-base tracking-[0.3em] uppercase font-semibold bg-background/80 focus-visible:ring-primary"
									disabled={isPending}
									required
									autoComplete="one-time-code"
									inputMode="text"
									aria-label="Kode akses Mizaj"
								/>
								<p className="text-xs text-muted-foreground">
									Gunakan kode yang dikirim oleh mentor atau admin.
								</p>
							</div>
						</CardContent>
						<CardFooter className="flex flex-col gap-3 pt-1">
							<Button
								type="submit"
								className="w-full h-11 text-sm sm:text-base font-semibold"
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

				<section className="pt-5 text-center">
					<p className="font-normal text-sm tracking-normal text-gray-500">
						Cari data diagnosis kamu ?{" "}
						<Link
							to="/search-diagnosis"
							className="font-medium hover:text-emerald-600"
						>
							Klik Disini!
						</Link>
					</p>
				</section>
			</div>
		</div>
	);
}
