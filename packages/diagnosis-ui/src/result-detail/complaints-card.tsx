import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { MessageCircle } from "lucide-react";

interface ComplaintsCardProps {
	complaint?: string | null;
}

export const ComplaintsCard = ({ complaint }: ComplaintsCardProps) => {
	if (!complaint) return null;

	return (
		<Card className="border border-border/50 shadow-sm">
			<CardHeader className="bg-muted/10 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2">
					<MessageCircle className="w-4 h-4 text-orange-500" />
					Keluhan Pasien
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4">
				<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
					{complaint}
				</p>
			</CardContent>
		</Card>
	);
};
