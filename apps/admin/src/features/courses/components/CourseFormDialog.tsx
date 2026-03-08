import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { Switch } from "@ithbi/ui/switch";
import { useEffect, useMemo, useState } from "react";
import type { PremiumClassListItem } from "@/features/courses/api/queries";

type CourseFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	submitLabel: string;
	initialData?: PremiumClassListItem | null;
	onSubmit: (payload: {
		title: string;
		level?: "Basic" | "Medium" | "Advance";
		typeClass?: "INTENSIF" | "PRAKTIKUM" | "TAMBAHAN";
		price: number;
		isInstallmentAvailable: boolean;
		installmentPerMonth: number;
		installmentMonths: number;
	}) => void;
	isSubmitting?: boolean;
	showTypeClass?: boolean;
};

const LEVEL_OPTIONS = ["Basic", "Medium", "Advance"] as const;
const TYPE_OPTIONS = [
	{ label: "Intensif", value: "INTENSIF" as const },
	{ label: "Praktikum", value: "PRAKTIKUM" as const },
	{ label: "Tambahan", value: "TAMBAHAN" as const },
];

const normalizeTypeClass = (value?: string) => {
	if (!value) return "INTENSIF";
	const lower = value.toLowerCase();
	if (lower === "praktikum") return "PRAKTIKUM";
	if (lower === "tambahan") return "TAMBAHAN";
	return "INTENSIF";
};

export function CourseFormDialog({
	open,
	onOpenChange,
	title,
	submitLabel,
	initialData,
	onSubmit,
	isSubmitting,
	showTypeClass,
}: CourseFormDialogProps) {
	const [classTitle, setClassTitle] = useState("");
	const [level, setLevel] = useState<"Basic" | "Medium" | "Advance">("Basic");
	const [typeClass, setTypeClass] = useState<
		"INTENSIF" | "PRAKTIKUM" | "TAMBAHAN"
	>("INTENSIF");
	const [price, setPrice] = useState(0);
	const [isInstallment, setIsInstallment] = useState(false);
	const [installmentPerMonth, setInstallmentPerMonth] = useState(0);
	const [installmentMonths, setInstallmentMonths] = useState(0);

	useEffect(() => {
		if (!open) return;
		if (initialData) {
			setClassTitle(initialData.title ?? "");
			setLevel(
				(initialData.level ?? "Basic") as "Basic" | "Medium" | "Advance",
			);
			setTypeClass(normalizeTypeClass(initialData.typeClass));
			setPrice(initialData.price ?? 0);
			setIsInstallment(Boolean(initialData.isInstallmentAvailable));
			setInstallmentPerMonth(initialData.installmentPerMonth ?? 0);
			setInstallmentMonths(initialData.installmentMonths ?? 0);
		} else {
			setClassTitle("");
			setLevel("Basic");
			setTypeClass("INTENSIF");
			setPrice(0);
			setIsInstallment(false);
			setInstallmentPerMonth(0);
			setInstallmentMonths(0);
		}
	}, [open, initialData]);

	const installmentTotal = useMemo(() => {
		return installmentPerMonth * installmentMonths;
	}, [installmentPerMonth, installmentMonths]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({
			title: classTitle,
			level: level || undefined,
			typeClass,
			price: Number(price),
			isInstallmentAvailable: isInstallment,
			installmentPerMonth: isInstallment ? Number(installmentPerMonth) : 0,
			installmentMonths: isInstallment ? Number(installmentMonths) : 0,
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[480px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">{title}</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-2">
						<Label htmlFor="title">Judul Kelas</Label>
						<Input
							id="title"
							value={classTitle}
							onChange={(event) => setClassTitle(event.target.value)}
							placeholder="Contoh: Kelas Thibbun Nabawi"
							required
						/>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="level">Level</Label>
							<Select
								value={level}
								onValueChange={(value) =>
									setLevel(value as "Basic" | "Medium" | "Advance")
								}
							>
								<SelectTrigger id="level">
									<SelectValue placeholder="Pilih level" />
								</SelectTrigger>
								<SelectContent>
									{LEVEL_OPTIONS.map((option) => (
										<SelectItem key={option} value={option}>
											{option}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{showTypeClass && (
							<div className="space-y-2">
								<Label htmlFor="typeClass">Tipe Kelas</Label>
								<Select
									value={typeClass}
									onValueChange={(value) =>
										setTypeClass(value as "INTENSIF" | "PRAKTIKUM" | "TAMBAHAN")
									}
								>
									<SelectTrigger id="typeClass">
										<SelectValue placeholder="Pilih tipe" />
									</SelectTrigger>
									<SelectContent>
										{TYPE_OPTIONS.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
					</div>

					<div className="space-y-2">
						<Label htmlFor="price">Harga</Label>
						<Input
							id="price"
							type="number"
							value={price}
							onChange={(event) => setPrice(Number(event.target.value))}
							placeholder="Contoh: 2500000"
							required
						/>
					</div>

					<div className="space-y-3">
						<div className="flex items-center gap-3">
							<Switch
								checked={isInstallment}
								onCheckedChange={setIsInstallment}
							/>
							<span className="text-sm text-gray-600">Tersedia Cicilan</span>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div className="space-y-2">
								<Label htmlFor="installmentPerMonth">Angsuran/Bulan</Label>
								<Input
									id="installmentPerMonth"
									type="number"
									value={installmentPerMonth}
									onChange={(event) =>
										setInstallmentPerMonth(Number(event.target.value))
									}
									disabled={!isInstallment}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="installmentMonths">Jumlah Bulan</Label>
								<Input
									id="installmentMonths"
									type="number"
									value={installmentMonths}
									onChange={(event) =>
										setInstallmentMonths(Number(event.target.value))
									}
									disabled={!isInstallment}
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label>Total Cicilan</Label>
							<Input value={installmentTotal} disabled readOnly />
						</div>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !classTitle}
						isLoading={isSubmitting}
					>
						{submitLabel}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
