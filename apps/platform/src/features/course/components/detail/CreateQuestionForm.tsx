import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateQnaThread } from "@/features/course/api/mutations";

interface CreateQuestionFormProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	premiumClassId: string;
}

export const CreateQuestionForm = ({
	open,
	onOpenChange,
	premiumClassId,
}: CreateQuestionFormProps) => {
	const { mutate: createThread, isPending } = useCreateQnaThread();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!open) {
			setErrorMessage(null);
		}
	}, [open]);

	const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setErrorMessage(null);

		const formData = new FormData(e.currentTarget);
		const content = formData.get("content") as string;

		// Get file input element to access FileList directly
		const fileInput = e.currentTarget.querySelector(
			'input[name="files"]',
		) as HTMLInputElement;
		const files = fileInput?.files;

		if (!content) {
			setErrorMessage("Pertanyaan tidak boleh kosong");
			return;
		}

		createThread(
			{
				premiumClassId,
				content,
				files: files,
			},
			{
				onSuccess: () => {
					onOpenChange(false);
				},
				onError: (error) => {
					setErrorMessage(error.message);
				},
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[580px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Buat Pertanyaan
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleCreate} className="space-y-5">
					<input type="hidden" name="premiumClassId" value={premiumClassId} />

					<div className="space-y-1">
						<Label htmlFor="content">Pertanyaan</Label>
						<Textarea
							id="content"
							name="content"
							rows={4}
							placeholder="Tulis pertanyaanmu di sini..."
							required
						/>
						{errorMessage && (
							<p className="text-sm text-red-500">{errorMessage}</p>
						)}
					</div>

					<div className="space-y-1">
						<Label htmlFor="files">Lampiran (opsional)</Label>
						<Input id="files" name="files" type="file" multiple />
						<p className="text-xs text-muted-foreground">
							Opsional: lampirkan materi atau catatan.
						</p>
					</div>

					<Button className="w-full mt-6" type="submit" disabled={isPending}>
						{isPending ? "Menyimpan..." : "Simpan"}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};
