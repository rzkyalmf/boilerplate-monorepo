import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Pill } from "lucide-react";

interface TreatmentHistoryCardProps {
	treatment?: string | null;
}

export const TreatmentHistoryCard = ({
	treatment,
}: TreatmentHistoryCardProps) => {
	if (!treatment) return null;

	return (
		<Card className="border border-border/50 shadow-sm">
			<CardHeader className="bg-muted/10 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2">
					<Pill className="w-4 h-4 text-blue-500" />
					Riwayat Pengobatan
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4">
				<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
					{treatment}
				</p>
			</CardContent>
		</Card>
	);
};
