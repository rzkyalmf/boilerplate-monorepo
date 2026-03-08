import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { ClipboardList, Stethoscope } from "lucide-react";
import type { MizajResultSummary } from "@/features/free-mizaj/api/queries";
import { RenderHTML } from "@/features/mizaj-scanner/components/diagnosis-result-detail/render-html";

export const RecommendationsCard = ({
	result,
}: {
	result: MizajResultSummary;
}) => {
	const { diagnosis } = result;
	const hasFormulas = Boolean(diagnosis.diseaseFormulas);
	const hasDetails = Boolean(diagnosis.diseaseDetails);

	return (
		<div className="space-y-6">
			<Card className="border-none shadow-md ring-1 ring-border/50 overflow-hidden">
				<CardHeader className="bg-gradient-to-br from-blue-50 via-sky-50 to-white border-b">
					<CardTitle className="flex items-center gap-2 text-base">
						<Stethoscope className="w-5 h-5 text-blue-600" />
						Rekomendasi Formula
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-5">
					<p
						className={
							hasFormulas
								? "text-sm text-foreground"
								: "text-sm text-muted-foreground"
						}
					>
						{hasFormulas
							? diagnosis.diseaseFormulas
							: "Formula sedang diproses."}
					</p>
				</CardContent>
			</Card>

			<Card className="border-none shadow-md ring-1 ring-border/50 overflow-hidden">
				<CardHeader className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white border-b">
					<CardTitle className="flex items-center gap-2 text-base">
						<ClipboardList className="w-5 h-5 text-green-600" />
						Detail Formula
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-5">
					{hasDetails ? (
						<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
							<RenderHTML content={diagnosis.diseaseDetails ?? null} />
						</div>
					) : (
						<p className="text-sm text-muted-foreground">
							Detail sedang diproses.
						</p>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
