import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { MinimalTiptapEditor } from "@ithbi/ui/minimal-tiptap";
import { Pill } from "lucide-react";
import type { ChangeEvent } from "react";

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
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							onChange("diseaseFormulas", e.target.value)
						}
						placeholder="Masukkan formula..."
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="diseaseDetails">Detail Formula</Label>
					<MinimalTiptapEditor
						value={diseaseDetails}
						onChange={(content: unknown) =>
							onChange(
								"diseaseDetails",
								typeof content === "string" ? content : JSON.stringify(content),
							)
						}
						className="h-87.5 w-full bg-white"
						placeholder="Masukkan detail resep..."
					/>
				</div>
			</CardContent>
		</Card>
	);
};
