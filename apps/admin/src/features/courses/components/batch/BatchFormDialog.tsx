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
import type { BatchListItem } from "@/features/courses/api/queries";

type BatchFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: BatchListItem | null;
	onSubmit: (payload: { batchName: string; date: string }) => void;
	isSubmitting?: boolean;
};

export function BatchFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: BatchFormDialogProps) {
	const [batchName, setBatchName] = useState("");
	const [date, setDate] = useState("");

	useEffect(() => {
		if (!open) return;
		setBatchName(
			initialData && "batchName" in initialData
				? (initialData.batchName ?? "")
				: "",
		);
		setDate(
			initialData && "date" in initialData ? (initialData.date ?? "") : "",
		);
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({ batchName, date });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[420px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">Edit Batch</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-2">
						<Label htmlFor="batch-name">Nama Batch</Label>
						<Input
							id="batch-name"
							value={batchName}
							onChange={(event) => setBatchName(event.target.value)}
							placeholder="Contoh: Batch 12"
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="batch-date">Tanggal</Label>
						<Input
							id="batch-date"
							value={date}
							onChange={(event) => setDate(event.target.value)}
							placeholder="Contoh: 12 Maret 2026"
							required
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !batchName || !date}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
