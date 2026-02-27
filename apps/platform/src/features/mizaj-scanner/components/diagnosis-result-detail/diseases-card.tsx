import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormulaSelectionDialog } from "./formula-selection-dialog";

interface DiseasesCardProps {
	diseases?: string[] | null;
	slug: string;
	patientName: string;
}

export const DiseasesCard = ({
	diseases,
	slug,
	patientName,
}: DiseasesCardProps) => {
	if (!Array.isArray(diseases) || diseases.length === 0) return null;

	return (
		<Card className="border-none shadow-sm ring-1 ring-border">
			<CardHeader className="bg-muted/10 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2">
					<Activity className="w-4 h-4 text-red-500" />
					<span>Penyakit Terkait</span>
					<div className="ml-auto flex items-center gap-2">
						<Badge variant="secondary">{diseases.length}</Badge>
						<FormulaSelectionDialog slug={slug} patientName={patientName} />
					</div>
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4">
				<div className="flex flex-wrap gap-2">
					{diseases.map((name: string) => (
						<Badge
							key={name}
							variant="outline"
							className="px-3 py-1.5 text-sm font-normal bg-red-50 text-red-700 border-red-100 hover:bg-red-100 transition-colors"
						>
							{name}
						</Badge>
					))}
				</div>
			</CardContent>
		</Card>
	);
};
