import { Stethoscope } from "lucide-react";
import { MinimalTiptapEditor } from "@/components/minimal-tiptap/minimal-tiptap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { CategoryData, IndicationData } from "../../api/queries";
import { JiwaDominantType } from "../../types";

interface AnalysisEditCardProps {
	categories?: CategoryData[];
	indications?: IndicationData[];
	data: {
		mizajCategoryId: string;
		indicationCategoryId: string;
		jiwaDominantType: JiwaDominantType | "";
		mizajCategoryDetails: string;
		indicationDetails: string;
	};
	onChange: (
		field:
			| "mizajCategoryId"
			| "indicationCategoryId"
			| "jiwaDominantType"
			| "mizajCategoryDetails"
			| "indicationDetails",
		value: string | JiwaDominantType,
	) => void;
}

export const AnalysisEditCard = ({
	categories,
	indications,
	data,
	onChange,
}: AnalysisEditCardProps) => {
	return (
		<Card className="border mt-6">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<Stethoscope className="w-4 h-4 text-green-600" />
					Hasil Analisis & Rekomendasi
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6 pt-6">
				<div className="grid grid-cols-2 gap-4">
					<div className="space-y-2">
						<Label>Kategori Mizaj</Label>
						<Select
							value={data.mizajCategoryId}
							onValueChange={(v) => onChange("mizajCategoryId", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih Kategori" />
							</SelectTrigger>
							<SelectContent>
								{categories?.map((c) => (
									<SelectItem key={c.id} value={c.id}>
										{c.type}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label>Indikasi Klinis</Label>
						<Select
							value={data.indicationCategoryId}
							onValueChange={(v) => onChange("indicationCategoryId", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih Indikasi" />
							</SelectTrigger>
							<SelectContent>
								{indications?.map((i) => (
									<SelectItem key={i.id} value={i.id}>
										{i.type}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2 col-span-2">
						<Label>Tipe Jiwa Dominan</Label>
						<Select
							value={data.jiwaDominantType}
							onValueChange={(v) => onChange("jiwaDominantType", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih Tipe Jiwa" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value={JiwaDominantType.PANAS}>Panas</SelectItem>
								<SelectItem value="DINGIN">Dingin</SelectItem>
								<SelectItem value="SEIMBANG">Seimbang</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>
				<div className="space-y-2">
					<Label>Detail Mizaj</Label>
					<MinimalTiptapEditor
						value={data.mizajCategoryDetails}
						onChange={(content) =>
							onChange("mizajCategoryDetails", content?.toString() || "")
						}
						className="min-h-32 h-96"
					/>
				</div>
				<div className="space-y-2">
					<Label>Detail Indikasi</Label>
					<MinimalTiptapEditor
						value={data.indicationDetails}
						onChange={(content) =>
							onChange("indicationDetails", content?.toString() || "")
						}
						className="min-h-32 h-96"
					/>
				</div>
			</CardContent>
		</Card>
	);
};
