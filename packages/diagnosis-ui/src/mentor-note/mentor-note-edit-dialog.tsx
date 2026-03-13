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
import { Textarea } from "@ithbi/ui/textarea";
import { Loader2 } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import type { MentorNoteRecord, MentorNoteUpdateInput } from "./types";

interface MentorNoteEditDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	note: MentorNoteRecord | null;
	isPending?: boolean;
	onUpdate: (input: MentorNoteUpdateInput) => Promise<void> | void;
	onSaved?: () => void;
}

export function MentorNoteEditDialog({
	open,
	onOpenChange,
	note,
	isPending,
	onUpdate,
	onSaved,
}: MentorNoteEditDialogProps) {
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [whatsappScreenshot, setWhatsappScreenshot] = useState<File | null>(
		null,
	);
	const [audioFile, setAudioFile] = useState<File | null>(null);

	useEffect(() => {
		if (!open) {
			setErrorMessage(null);
			setWhatsappScreenshot(null);
			setAudioFile(null);
		}
	}, [open]);

	const parsedDuration = useMemo(() => {
		const text = note?.durationText?.trim() || "";
		const parts = text.split(/\s+/);
		if (parts.length >= 2) {
			return {
				value: parts[0],
				unit: parts.slice(1).join(" "),
			};
		}
		return { value: "", unit: "Hari" };
	}, [note?.durationText]);

	if (!note) return null;

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setErrorMessage(null);

		const form = e.currentTarget;
		const fd = new FormData(form);

		const durationValue = fd.get("durationValue") as string;
		const durationUnit = fd.get("durationUnit") as string;
		const durationText =
			durationValue && durationUnit ? `${durationValue} ${durationUnit}` : "";

		const progressNumber = fd.get("progressNumber") as string;
		const medicines = (fd.get("medicines") as string) ?? "";
		const therapies = (fd.get("therapies") as string) ?? "";
		const patientResponse = (fd.get("patientResponse") as string) ?? "";

		if (!progressNumber) {
			setErrorMessage("Progress wajib diisi");
			return;
		}
		if (!durationValue || !durationUnit) {
			setErrorMessage("Durasi wajib diisi");
			return;
		}

		try {
			await onUpdate({
				noteId: note.id,
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
				whatsappScreenshot,
				audioFile,
			});
			onOpenChange(false);
			onSaved?.();
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Gagal menyimpan";
			setErrorMessage(message);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-130">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Catatan
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-1">
						<Label htmlFor="progressNumber">Progres</Label>
						<Input
							id="progressNumber"
							name="progressNumber"
							type="number"
							min={0}
							placeholder="Contoh: 1"
							defaultValue={
								typeof note.progressNumber === "number"
									? note.progressNumber
									: ""
							}
							disabled={isPending}
							required
						/>
					</div>

					<div className="space-y-1">
						<Label htmlFor="durationValue">Durasi</Label>
						<div className="flex gap-2">
							<Input
								id="durationValue"
								name="durationValue"
								type="number"
								min={1}
								className="flex-1"
								placeholder="Contoh: 7"
								defaultValue={parsedDuration.value}
								disabled={isPending}
								required
							/>
							<Select
								name="durationUnit"
								defaultValue={parsedDuration.unit || "Hari"}
								disabled={isPending}
							>
								<SelectTrigger className="w-27.5">
									<SelectValue placeholder="Satuan" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="Hari">Hari</SelectItem>
									<SelectItem value="Bulan">Bulan</SelectItem>
									<SelectItem value="Tahun">Tahun</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="space-y-1">
						<Label htmlFor="medicines">Obat</Label>
						<Textarea
							id="medicines"
							name="medicines"
							className="min-h-20"
							placeholder="Tulis resep/obat yang dianjurkan"
							defaultValue={note.medicines || ""}
							disabled={isPending}
						/>
					</div>

					<div className="space-y-1">
						<Label htmlFor="therapies">Terapi</Label>
						<Textarea
							id="therapies"
							name="therapies"
							className="min-h-20"
							placeholder="Tulis terapi yang disarankan"
							defaultValue={note.therapies || ""}
							disabled={isPending}
						/>
					</div>

					<div className="space-y-1">
						<Label htmlFor="patientResponse">Respon/Status</Label>
						<Textarea
							id="patientResponse"
							name="patientResponse"
							className="min-h-20"
							placeholder="Tulis respon pasien terhadap pengobatan/terapi"
							defaultValue={note.patientResponse || ""}
							disabled={isPending}
						/>
					</div>

					<div className="space-y-1">
						<Label htmlFor="whatsappScreenshot">WhatsApp Screenshot</Label>
						<Input
							id="whatsappScreenshot"
							name="whatsappScreenshot"
							type="file"
							accept="image/*"
							disabled={isPending}
							onChange={(e: ChangeEvent<HTMLInputElement>) => {
								const file = e.target.files?.[0] ?? null;
								setWhatsappScreenshot(file);
							}}
						/>
						{whatsappScreenshot && (
							<p
								className="text-xs text-gray-500 truncate"
								title={whatsappScreenshot.name}
							>
								{whatsappScreenshot.name}
							</p>
						)}
					</div>

					<div className="space-y-1">
						<Label htmlFor="audioFile">Audio File</Label>
						<Input
							id="audioFile"
							name="audioFile"
							type="file"
							accept="audio/*"
							disabled={isPending}
							onChange={(e: ChangeEvent<HTMLInputElement>) => {
								const file = e.target.files?.[0] ?? null;
								setAudioFile(file);
							}}
						/>
						{audioFile && (
							<p
								className="text-xs text-gray-500 truncate"
								title={audioFile.name}
							>
								{audioFile.name}
							</p>
						)}
					</div>

					{errorMessage && (
						<p className="text-sm text-destructive">{errorMessage}</p>
					)}

					<Button type="submit" className="w-full" disabled={isPending}>
						{isPending ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Menyimpan...
							</>
						) : (
							"Simpan Catatan"
						)}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
