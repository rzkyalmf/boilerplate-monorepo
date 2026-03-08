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
import type { ChapterListItem } from "@/features/courses/api/queries";

type ChapterFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: ChapterListItem | null;
	onSubmit: (payload: { title: string; index: number }) => void;
	isSubmitting?: boolean;
};

export function ChapterFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: ChapterFormDialogProps) {
	const [title, setTitle] = useState("");
	const [index, setIndex] = useState(1);

	useEffect(() => {
		if (!open) return;
		setTitle(initialData?.title ?? "");
		setIndex(initialData?.index ?? 1);
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({ title, index: Number(index) });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[380px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Chapter
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-2">
						<Label htmlFor="chapter-index">Nomor/Index</Label>
						<Input
							id="chapter-index"
							type="number"
							value={index}
							onChange={(event) => setIndex(Number(event.target.value))}
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="chapter-title">Nama Bab/Chapter</Label>
						<Input
							id="chapter-title"
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							placeholder="Contoh: BAB 1: Ruqyah & Fasdhu"
							required
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !title}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
