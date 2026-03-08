import { Card, CardContent } from "@ithbi/ui/card";
import { Activity, Info, Stethoscope, User } from "lucide-react";
import type { MizajResultSummary } from "@/features/free-mizaj/api/queries";
import { RenderHTML } from "@/features/mizaj-scanner/components/diagnosis-result-detail/render-html";

export const AnalysisCard = ({ result }: { result: MizajResultSummary }) => {
	const { diagnosis } = result;

	return (
		<Card className="border-none shadow-lg ring-1 ring-border/50 overflow-hidden">
			<div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-background p-6 border-b border-emerald-100 dark:border-emerald-900/50">
				<div className="flex flex-col gap-4">
					<div className="space-y-1.5">
						<div className="flex items-center gap-2">
							<span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
							<span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
								Hasil Analisis
							</span>
						</div>
						<h2 className="text-2xl font-bold text-foreground tracking-tight">
							{diagnosis.mizajCategory.type}
						</h2>
					</div>

					<div className="flex items-start gap-3 bg-white/80 dark:bg-black/40 p-4 rounded-xl border border-emerald-100/50 dark:border-emerald-900/30 backdrop-blur-sm shadow-sm">
						<div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg flex-shrink-0 mt-0.5">
							<Stethoscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
						</div>
						<div>
							<p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">
								Indikasi Klinis
							</p>
							<p className="text-base font-semibold text-foreground leading-snug">
								{diagnosis.indication.type}
							</p>
						</div>
					</div>
				</div>
			</div>

			<CardContent className="p-0 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar">
				<div className="p-6 space-y-8">
					<div className="space-y-4">
						<div className="flex items-center gap-2 pb-3 border-b border-border/50">
							<div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/50 rounded-md">
								<Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
							</div>
							<h3 className="font-semibold text-foreground">
								Penjelasan Mizaj
							</h3>
						</div>
						<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
							<RenderHTML content={diagnosis.mizajCategory.details} />
						</div>
					</div>

					<div className="space-y-4">
						<div className="flex items-center gap-2 pb-3 border-b border-border/50">
							<div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-md">
								<Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
							</div>
							<h3 className="font-semibold text-foreground">
								Penjelasan Indikasi
							</h3>
						</div>
						<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
							<RenderHTML content={diagnosis.indication.details} />
						</div>
					</div>

					<div className="space-y-4">
						<div className="flex items-center gap-2 pb-3 border-b border-border/50">
							<div className="p-1.5 bg-yellow-100 dark:bg-yellow-900/50 rounded-md">
								<User className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
							</div>
							<h3 className="font-semibold text-foreground">
								Tipe Jiwa Dominan
							</h3>
						</div>
						<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
							<p className="text-lg font-medium">
								{diagnosis.jiwaDominantType}
							</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};
