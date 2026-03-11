import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ithbi/ui/tabs";
import { Link } from "@tanstack/react-router";
import { Copy, MessageSquareWarning, Search } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import type { MizajResultSummary } from "@/features/mizaj-scanner/api/queries";
import { AnalysisCard } from "./result-detail/analysis-card";
import { DiseasesCard } from "./result-detail/diseases-card";
import { PatientInfoCard } from "./result-detail/patient-info-card";
import { RecommendationsCard } from "./result-detail/recommendations-card";

export const ResultContent = ({ result }: { result: MizajResultSummary }) => {
	const [isCopying, setIsCopying] = useState(false);
	const hasRecommendations =
		Boolean(result.diagnosis.diseaseFormulas) ||
		Boolean(result.diagnosis.diseaseDetails) ||
		(Array.isArray(result.patient.diseases) &&
			result.patient.diseases.length > 0);

	const handleCopyLink = async () => {
		if (typeof window === "undefined") return;
		const url = window.location.href;
		try {
			setIsCopying(true);
			await navigator.clipboard.writeText(url);
			toast.success("Link berhasil disalin");
		} catch {
			toast.error("Gagal menyalin link");
		} finally {
			setIsCopying(false);
		}
	};

	return (
		<div className="min-h-screen rounded-2xl p-10 bg-linear-to-b from-slate-50 via-white to-white">
			<div className="max-w-7xl mx-auto space-y-8 py-8 px-4 sm:px-6 lg:px-8">
				<div className="flex flex-col gap-2">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight ">
							Mizaj Scanner{" "}
							<i className="font-light text-emerald-600">• {result.slug}</i>
						</h1>
						<div className="flex flex-wrap items-center gap-2">
							<Button
								size="sm"
								variant="outline"
								onClick={handleCopyLink}
								disabled={isCopying}
								className="gap-2"
							>
								<Copy className="h-4 w-4" />
								Simpan Halaman
							</Button>
							<Button variant="outline" size="sm" asChild className="gap-2">
								<Link to="/search-diagnosis">
									<Search className="w-4 h-4" />
									Cari Data
								</Link>
							</Button>
						</div>
					</div>

					<p className="text-sm text-muted-foreground max-w-xl">
						Ringkasan hasil, rekomendasi, dan penjelasan yang mudah dipahami
						untuk membantu Anda mengambil langkah berikutnya.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
					<div className="lg:col-span-4 space-y-6 lg:sticky top-6 h-fit">
						<PatientInfoCard result={result} />
						<DiseasesCard diseases={result.patient.diseases} />

						<p className="text-sm text-center px-5 text-muted-foreground">
							Demi menjaga privasi, data pasien yang di tampilkan hanya yang
							bersifat umum
						</p>
					</div>

					<div className="lg:col-span-8 space-y-6">
						<Card className="border-slate-100 bg-linear-to-br from-slate-50 via-white to-slate-50 shadow-sm w-full">
							<CardHeader className="pb-3">
								<CardTitle className="flex items-center gap-2 text-base">
									<MessageSquareWarning className="w-5 h-5 text-amber-600" />
									Informasi Penting
								</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-muted-foreground">
									Hasil diagnosis bersifat dinamis dan bisa diperbarui oleh
									mentor. Mohon periksa halaman ini secara berkala dan hubungi
									mentor atau admin untuk penjelasan lengkap serta konsultasi
									lanjutan.
								</p>
							</CardContent>
						</Card>
						<Tabs defaultValue="analisis" className="w-full">
							<TabsList className="w-full justify-start rounded-none border-b border-slate-200 bg-transparent p-0 h-auto overflow-x-auto">
								<TabsTrigger
									value="analisis"
									className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-slate-500 shadow-none transition-colors hover:text-slate-700 hover:border-slate-300 data-[state=active]:border-emerald-500 data-[state=active]:text-emerald-600 data-[state=active]:shadow-none data-[state=active]:bg-transparent"
								>
									Analisis
								</TabsTrigger>
								<TabsTrigger
									value="rekomendasi"
									disabled={!hasRecommendations}
									className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-slate-500 shadow-none transition-colors hover:text-slate-700 hover:border-slate-300 data-[state=active]:border-emerald-500 data-[state=active]:text-emerald-600 data-[state=active]:shadow-none data-[state=active]:bg-transparent"
								>
									Resep Formula
								</TabsTrigger>
							</TabsList>
							<TabsContent value="analisis" className="mt-6">
								<AnalysisCard result={result} />
							</TabsContent>
							<TabsContent value="rekomendasi" className="mt-6">
								<RecommendationsCard result={result} />
							</TabsContent>
						</Tabs>
					</div>
				</div>
			</div>
		</div>
	);
};
