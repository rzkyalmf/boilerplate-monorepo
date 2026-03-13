import { sanitizeHTML } from "@ithbi/shared-utils";
import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { MinimalTiptapEditor } from "@ithbi/ui/minimal-tiptap";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { useEffect, useState } from "react";
import type { TensiFormulaItem } from "@/features/diagnosis/api/queries";

type TensiFormulaFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: TensiFormulaItem | null;
	onSubmit: (payload: {
		name: string;
		description: string;
		ageCategory: "ADULT" | "CHILD";
		sistolikMin: number;
		sistolikMax: number;
		diastolikMin: number;
		diastolikMax: number;
		heartRateMin: number;
		heartRateMax: number;
		oxygenSaturationMin: number;
		oxygenSaturationMax: number;
	}) => void;
	isSubmitting?: boolean;
};

export function TensiFormulaFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: TensiFormulaFormDialogProps) {
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [ageCategory, setAgeCategory] = useState<"ADULT" | "CHILD">("ADULT");
	const [sistolikMin, setSistolikMin] = useState(0);
	const [sistolikMax, setSistolikMax] = useState(0);
	const [diastolikMin, setDiastolikMin] = useState(0);
	const [diastolikMax, setDiastolikMax] = useState(0);
	const [heartRateMin, setHeartRateMin] = useState(0);
	const [heartRateMax, setHeartRateMax] = useState(0);
	const [oxygenSaturationMin, setOxygenSaturationMin] = useState(0);
	const [oxygenSaturationMax, setOxygenSaturationMax] = useState(0);

	useEffect(() => {
		if (!open) return;
		setName(initialData?.name ?? "");
		setDescription(initialData?.description ?? "");
		setAgeCategory(initialData?.ageCategory ?? "ADULT");
		setSistolikMin(initialData?.sistolikMin ?? 0);
		setSistolikMax(initialData?.sistolikMax ?? 0);
		setDiastolikMin(initialData?.diastolikMin ?? 0);
		setDiastolikMax(initialData?.diastolikMax ?? 0);
		setHeartRateMin(initialData?.heartRateMin ?? 0);
		setHeartRateMax(initialData?.heartRateMax ?? 0);
		setOxygenSaturationMin(initialData?.oxygenSaturationMin ?? 0);
		setOxygenSaturationMax(initialData?.oxygenSaturationMax ?? 0);
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const normalizedDescription = sanitizeHTML(description || "");
		const isAdult = ageCategory === "ADULT";
		onSubmit({
			name,
			description: normalizedDescription,
			ageCategory,
			sistolikMin: isAdult ? Number(sistolikMin) : 0,
			sistolikMax: isAdult ? Number(sistolikMax) : 0,
			diastolikMin: isAdult ? Number(diastolikMin) : 0,
			diastolikMax: isAdult ? Number(diastolikMax) : 0,
			heartRateMin: isAdult ? Number(heartRateMin) : 0,
			heartRateMax: isAdult ? Number(heartRateMax) : 0,
			oxygenSaturationMin: isAdult ? 0 : Number(oxygenSaturationMin),
			oxygenSaturationMax: isAdult ? 0 : Number(oxygenSaturationMax),
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-160 max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Formula Tensi
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-1">
						<Label htmlFor="tensi-name">Nama Formula</Label>
						<Input
							id="tensi-name"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder="Contoh: Formula Tensi Normal"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label>Deskripsi</Label>
						<MinimalTiptapEditor
							value={description}
							onChange={(content) => setDescription(content?.toString() || "")}
							className="min-h-32 h-96"
						/>
					</div>

					<div className="space-y-1">
						<Label>Kategori Usia</Label>
						<Select
							value={ageCategory}
							onValueChange={(value) =>
								setAgeCategory(value as "ADULT" | "CHILD")
							}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih kategori usia" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="ADULT">Dewasa</SelectItem>
								<SelectItem value="CHILD">Anak</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<Label htmlFor="sistolik-min">Sistolik Min</Label>
							<Input
								id="sistolik-min"
								type="number"
								value={sistolikMin}
								onChange={(event) => setSistolikMin(Number(event.target.value))}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
						<div className="space-y-1">
							<Label htmlFor="sistolik-max">Sistolik Max</Label>
							<Input
								id="sistolik-max"
								type="number"
								value={sistolikMax}
								onChange={(event) => setSistolikMax(Number(event.target.value))}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<Label htmlFor="diastolik-min">Diastolik Min</Label>
							<Input
								id="diastolik-min"
								type="number"
								value={diastolikMin}
								onChange={(event) =>
									setDiastolikMin(Number(event.target.value))
								}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
						<div className="space-y-1">
							<Label htmlFor="diastolik-max">Diastolik Max</Label>
							<Input
								id="diastolik-max"
								type="number"
								value={diastolikMax}
								onChange={(event) =>
									setDiastolikMax(Number(event.target.value))
								}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<Label htmlFor="heart-rate-min">Detak Jantung Min</Label>
							<Input
								id="heart-rate-min"
								type="number"
								value={heartRateMin}
								onChange={(event) =>
									setHeartRateMin(Number(event.target.value))
								}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
						<div className="space-y-1">
							<Label htmlFor="heart-rate-max">Detak Jantung Max</Label>
							<Input
								id="heart-rate-max"
								type="number"
								value={heartRateMax}
								onChange={(event) =>
									setHeartRateMax(Number(event.target.value))
								}
								disabled={ageCategory === "CHILD"}
								required={ageCategory === "ADULT"}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<Label htmlFor="oxygen-min">Saturasi Oksigen Min</Label>
							<Input
								id="oxygen-min"
								type="number"
								value={oxygenSaturationMin}
								onChange={(event) =>
									setOxygenSaturationMin(Number(event.target.value))
								}
								disabled={ageCategory === "ADULT"}
								required={ageCategory === "CHILD"}
							/>
						</div>
						<div className="space-y-1">
							<Label htmlFor="oxygen-max">Saturasi Oksigen Max</Label>
							<Input
								id="oxygen-max"
								type="number"
								value={oxygenSaturationMax}
								onChange={(event) =>
									setOxygenSaturationMax(Number(event.target.value))
								}
								disabled={ageCategory === "ADULT"}
								required={ageCategory === "CHILD"}
							/>
						</div>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !name}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
