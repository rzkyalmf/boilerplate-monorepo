import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@ithbi/ui/dropdown-menu";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { MinimalTiptapEditor } from "@ithbi/ui/minimal-tiptap";
import { useEffect, useMemo, useState } from "react";
import type {
	DiseaseItem,
	TreatmentFormulaItem,
} from "@/features/diagnosis/api/queries";
import { sanitizeHTML } from "@/lib/utils";

type TreatmentFormulaFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: TreatmentFormulaItem | null;
	diseases: DiseaseItem[];
	onSubmit: (payload: {
		name: string;
		description: string | null;
		diseaseIds: string[];
	}) => void;
	isSubmitting?: boolean;
	title: string;
	submitLabel: string;
};

export function TreatmentFormulaFormDialog({
	open,
	onOpenChange,
	initialData,
	diseases,
	onSubmit,
	isSubmitting,
	title,
	submitLabel,
}: TreatmentFormulaFormDialogProps) {
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [selectedIds, setSelectedIds] = useState<string[]>([]);

	useEffect(() => {
		if (!open) return;
		setName(initialData?.name ?? "");
		setDescription(initialData?.description ?? "");
		setSelectedIds((initialData?.diseases ?? []).map((d) => d.id));
	}, [open, initialData]);

	const selectedCount = useMemo(() => selectedIds.length, [selectedIds]);

	const toggleDisease = (id: string) => {
		setSelectedIds((prev) =>
			prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
		);
	};

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const normalizedDescription = description
			? sanitizeHTML(description)
			: null;
		onSubmit({
			name,
			description: normalizedDescription,
			diseaseIds: selectedIds,
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">{title}</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-1">
						<Label htmlFor="formula-name">Nama Formula</Label>
						<Input
							id="formula-name"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder="Contoh: Formula Herbal"
							required
						/>
					</div>

					<div className="space-y-1">
						<Label>Deskripsi</Label>
						<MinimalTiptapEditor
							value={description}
							onChange={(content) => setDescription(content?.toString() || "")}
							className="min-h-32 h-96"
						/>
					</div>

					<div className="space-y-2">
						<Label>Relasi Penyakit</Label>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="outline" className="w-full justify-between">
									{selectedCount > 0
										? `Terpilih: ${String(selectedCount)} penyakit`
										: "Pilih penyakit yang terkait"}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)]">
								{diseases.length === 0 ? (
									<div className="px-2 py-1.5 text-sm text-muted-foreground">
										Tidak ada data penyakit.
									</div>
								) : (
									diseases.map((d) => (
										<DropdownMenuCheckboxItem
											key={d.id}
											checked={selectedIds.includes(d.id)}
											onCheckedChange={() => toggleDisease(d.id)}
										>
											{d.name}
										</DropdownMenuCheckboxItem>
									))
								)}
							</DropdownMenuContent>
						</DropdownMenu>
						<span className="text-xs text-muted-foreground">
							Bisa memilih lebih dari 1 penyakit.
						</span>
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
