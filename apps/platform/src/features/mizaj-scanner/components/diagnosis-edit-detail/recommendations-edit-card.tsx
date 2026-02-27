import { Pill } from "lucide-react";
import { MinimalTiptapEditor } from "@/components/minimal-tiptap/minimal-tiptap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RecommendationsEditCardProps {
	diseaseFormulas: string;
	diseaseDetails: string;
	onChange: (
		field: "diseaseFormulas" | "diseaseDetails",
		value: string,
	) => void;
}

export const RecommendationsEditCard = ({
	diseaseFormulas,
	diseaseDetails,
	onChange,
}: RecommendationsEditCardProps) => {
	return (
		<Card className="border mt-6">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<Pill className="w-4 h-4 text-emerald-600" />
					Rekomendasi Obat / Resep Obat
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4 pt-6">
				<div className="space-y-2">
					<Label htmlFor="diseaseFormulas">Formula Penyakit</Label>
					<Input
						id="diseaseFormulas"
						value={diseaseFormulas}
						onChange={(e) => onChange("diseaseFormulas", e.target.value)}
						placeholder="Masukkan formula..."
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="diseaseDetails">Detail Formula</Label>
					<MinimalTiptapEditor
						value={diseaseDetails}
						onChange={(content) =>
							onChange("diseaseDetails", content?.toString() || "")
						}
						className="h-[350px] w-full bg-white"
						placeholder="Masukkan detail resep..."
					/>
				</div>
			</CardContent>
		</Card>
	);
};
