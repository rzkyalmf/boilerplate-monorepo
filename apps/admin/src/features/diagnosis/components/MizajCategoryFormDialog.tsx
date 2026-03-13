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
import { useEffect, useState } from "react";
import type { MizajCategoryItem } from "@/features/diagnosis/api/queries";

type MizajCategoryFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: MizajCategoryItem | null;
	onSubmit: (payload: { type: string; details: string }) => void;
	isSubmitting?: boolean;
};

export function MizajCategoryFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: MizajCategoryFormDialogProps) {
	const [type, setType] = useState("");
	const [details, setDetails] = useState("");

	useEffect(() => {
		if (!open) return;
		setType(initialData?.type ?? "");
		setDetails(initialData?.details ?? "");
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({
			type,
			details: sanitizeHTML(details || ""),
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-160 max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Kategori Mizaj
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-1">
						<Label htmlFor="mizaj-type">Tipe Mizaj</Label>
						<Input
							id="mizaj-type"
							value={type}
							onChange={(event) => setType(event.target.value)}
							placeholder="Contoh: PANAS_KERING"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label>Detail Mizaj</Label>
						<MinimalTiptapEditor
							value={details}
							onChange={(content) => setDetails(content?.toString() || "")}
							className="min-h-32 h-96"
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !type}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
