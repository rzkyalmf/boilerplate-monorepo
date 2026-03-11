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
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CircleX, Loader2, SearchCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetDiagnosisResult } from "@/features/mizaj-scanner/api/queries";

export const Route = createFileRoute("/search-diagnosis/")({
	component: MizajSearchPage,
});

function MizajSearchPage() {
	const navigate = useNavigate();
	const [slugInput, setSlugInput] = useState("");
	const [submittedSlug, setSubmittedSlug] = useState("");
	const { data, isLoading, isError, error } =
		useGetDiagnosisResult(submittedSlug);

	useEffect(() => {
		if (!data || !submittedSlug) return;
		navigate({
			to: "/mizaj-result/$slug",
			params: { slug: submittedSlug },
		});
	}, [data, submittedSlug, navigate]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const value = slugInput.trim();
		if (!value) return;
		setSubmittedSlug(value);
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
							<SearchCheck className="h-7 w-7 text-emerald-600" />
						</div>
						<div className="space-y-1">
							<CardTitle className="text-xl font-semibold tracking-tight text-gray-900">
								Cari Hasil Diagnosa
							</CardTitle>
							<CardDescription className="text-sm text-gray-600">
								Masukkan ID hasil diagnosa untuk melihat laporan.
							</CardDescription>
						</div>
					</CardHeader>
					<form onSubmit={handleSubmit}>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Input
									id="slug-search"
									placeholder="*******"
									value={slugInput}
									onChange={(e) => setSlugInput(e.target.value)}
									className="h-11 text-center text-base tracking-[0.2em] uppercase font-semibold"
									disabled={isLoading}
									required
								/>
							</div>
							{isError && (
								<div className="rounded-lg bg-red-50 p-3 text-center">
									<p className="text-sm text-red-600 font-medium">
										{error instanceof Error
											? error.message
											: "Hasil tidak ditemukan"}
									</p>
								</div>
							)}
							<CardFooter className="flex flex-col gap-3 p-0 pt-2 pb-4">
								<Button
									type="submit"
									className="w-full h-11 text-sm sm:text-base font-semibold shadow-lg shadow-emerald-500/20"
									disabled={isLoading || !slugInput.trim()}
								>
									{isLoading ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Mencari...
										</>
									) : (
										"Cari Data"
									)}
								</Button>
							</CardFooter>
						</CardContent>
					</form>
				</Card>

				<section className="pt-8 text-center">
					<p className="font-normal text-sm tracking-normal text-gray-500">
						Ingin akses Mizaj Scanner ?{" "}
						<Link
							to="/mizaj-scanner"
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
