import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { RenderHtml } from "@ithbi/ui/render-html";
import { CheckCircle2, FileText, Pill } from "lucide-react";

interface RecommendationsCardProps {
	diseaseFormulas?: string | null;
	diseaseDetails?: string | null;
}

export const RecommendationsCard = ({
	diseaseFormulas,
	diseaseDetails,
}: RecommendationsCardProps) => {
	if (!diseaseFormulas && !diseaseDetails) return null;

	return (
		<Card className="border-none shadow-sm ring-1 ring-border overflow-hidden">
			<CardHeader className="bg-muted/10 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2">
					<CheckCircle2 className="w-4 h-4 text-emerald-500" />
					Rekomendasi & Penanganan
				</CardTitle>
			</CardHeader>
			<CardContent className="p-0">
				{diseaseFormulas && (
					<div className="p-5 border-b border-border/50 bg-amber-50/30 dark:bg-amber-950/10">
						<h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-400">
							<Pill className="w-3.5 h-3.5" />
							Rekomendasi Obat
						</h4>
						<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
							{diseaseFormulas}
						</p>
					</div>
				)}

				{diseaseDetails && (
					<div className="p-5 bg-emerald-50/30 dark:bg-emerald-950/10">
						<h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
							<FileText className="w-3.5 h-3.5" />
							Detail Resep
						</h4>
						<RenderHtml content={diseaseDetails} />
					</div>
				)}
			</CardContent>
		</Card>
	);
};
