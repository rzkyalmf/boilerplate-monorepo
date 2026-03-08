import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { useEffect, useState } from "react";
import type { DiseaseItem } from "@/features/diagnosis/api/queries";

type DiseaseFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: DiseaseItem | null;
	onSubmit: (payload: { name: string }) => void;
	isSubmitting?: boolean;
	title: string;
	submitLabel: string;
};

export function DiseaseFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
	title,
	submitLabel,
}: DiseaseFormDialogProps) {
	const [name, setName] = useState("");

	useEffect(() => {
		if (!open) return;
		setName(initialData?.name ?? "");
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({ name });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[460px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">{title}</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-1">
						<Label htmlFor="disease-name">Nama Penyakit</Label>
						<Input
							id="disease-name"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder="Contoh: Hipertensi"
							required
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !name}
						isLoading={isSubmitting}
					>
						{submitLabel}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
