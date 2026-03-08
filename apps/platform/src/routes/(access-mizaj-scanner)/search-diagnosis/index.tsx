import { Button } from "@ithbi/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@ithbi/ui/card";
import { Input } from "@ithbi/ui/input";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetDiagnosisResult } from "@/features/free-mizaj/api/queries";

export const Route = createFileRoute(
	"/(access-mizaj-scanner)/search-diagnosis/",
)({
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
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
			<div className="w-full max-w-md">
				<Card className="rounded-2xl border border-border/60 bg-card shadow-sm">
					<CardHeader className="space-y-3 text-center">
						<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-yellow-50">
							<Search className="h-7 w-7 text-yellow-600" />
						</div>
						<div className="space-y-1">
							<CardTitle className="text-xl font-semibold tracking-tight">
								Cari Hasil Diagnosa
							</CardTitle>
							<CardDescription className="text-sm text-muted-foreground">
								Masukkan slug atau ID hasil untuk melihat laporan.
							</CardDescription>
						</div>
					</CardHeader>
					<form onSubmit={handleSubmit}>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Input
									id="slug-search"
									placeholder="Masukkan slug/ID"
									value={slugInput}
									onChange={(e) => setSlugInput(e.target.value)}
									className="h-11 text-center text-base tracking-[0.2em] uppercase font-semibold bg-background/80 focus-visible:ring-primary"
									disabled={isLoading}
									required
								/>
							</div>
							{isError && (
								<p className="text-sm text-destructive text-center">
									{error instanceof Error
										? error.message
										: "Hasil tidak ditemukan"}
								</p>
							)}
							<Button
								type="submit"
								className="w-full h-11 text-sm sm:text-base font-semibold"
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
						</CardContent>
					</form>
				</Card>

				<section className="pt-5 text-center">
					<p className="font-normal text-sm tracking-normal text-gray-500">
						Ingin akses Mizaj Scanner ?{" "}
						<Link
							to="/mizaj-scanner"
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
