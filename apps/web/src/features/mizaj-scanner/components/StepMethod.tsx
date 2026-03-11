import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@ithbi/ui/card";
import { useAtom } from "jotai";
import { ClipboardList, Stethoscope } from "lucide-react";
import {
	type DiagnosisMethod,
	diagnosisMethodAtom,
} from "@/features/mizaj-scanner/stores/diagnosis-store";

export const StepMethod = () => {
	const [method, setMethod] = useAtom(diagnosisMethodAtom);

	const selectMethod = (value: DiagnosisMethod) => {
		setMethod(value);
	};

	/* =====================================================
     METHOD CARD COMPONENT (Reusable)
  ===================================================== */

	const MethodCard = ({
		value,
		title,
		description,
		icon,
		features,
		disabled,
	}: {
		value: DiagnosisMethod;
		title: string;
		description: string;
		icon: React.ReactNode;
		features: string[];
		disabled?: boolean;
	}) => {
		const isSelected = method === value;

		return (
			<Card
				onClick={disabled ? undefined : () => selectMethod(value)}
				className={`transition-all duration-200 border relative overflow-hidden ${
					disabled
						? "cursor-not-allowed opacity-60"
						: "cursor-pointer hover:border-primary/50 hover:shadow-md"
				} ${isSelected ? "border-emerald-600 border-2" : "border-border"}`}
			>
				{/* Radio Indicator */}
				<div className="absolute top-3 right-3">
					<div
						className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
              ${isSelected ? "border-primary bg-primary" : "border-gray-300"}`}
					>
						{isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
					</div>
				</div>

				<CardHeader className="text-center pb-2">
					<div className="mx-auto w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
						{icon}
					</div>
					<CardTitle className="text-lg">{title}</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>

				<CardContent className="text-sm text-muted-foreground">
					<ul className="space-y-2 text-xs bg-slate-50 p-3 rounded-lg">
						{features.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<span className="text-primary mt-1">•</span>
								<span>{item}</span>
							</li>
						))}
					</ul>
				</CardContent>
			</Card>
		);
	};

	/* =====================================================
     UI
  ===================================================== */

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
			<MethodCard
				value="SOAL"
				title="Kuesioner Gejala"
				description="Metode Tanya Jawab"
				icon={<ClipboardList className="w-8 h-8 text-blue-600" />}
				features={[
					"Cocok untuk diagnosis jarak jauh",
					"Menilai kondisi secara menyeluruh",
					"Estimasi waktu: 5-10 menit",
				]}
			/>

			<MethodCard
				value="TENSI"
				title="Diagnosis Tensi"
				description="Analisis Tekanan Darah & Nadi"
				icon={<Stethoscope className="w-8 h-8 text-red-600" />}
				disabled
				features={[
					"Memerlukan alat tensimeter",
					"Lebih akurat untuk kondisi fisik",
					"Estimasi waktu: 3-5 menit",
				]}
			/>
		</div>
	);
};
