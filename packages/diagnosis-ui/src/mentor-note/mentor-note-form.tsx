import { Button } from "@ithbi/ui/button";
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
import { useState } from "react";
import type { MentorNoteCreateInput } from "./types";

interface MentorNoteFormProps {
	isPending?: boolean;
	onCreate: (input: MentorNoteCreateInput) => Promise<void> | void;
	onCreated?: () => void;
}

export function MentorNoteForm({
	isPending,
	onCreate,
	onCreated,
}: MentorNoteFormProps) {
	const [whatsappScreenshot, setWhatsappScreenshot] = useState<File | null>(
		null,
	);
	const [audioFile, setAudioFile] = useState<File | null>(null);
	const [key, setKey] = useState(0);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);

		const durationValue = formData.get("durationValue") as string;
		const durationUnit = formData.get("durationUnit") as string;
		const durationText =
			durationValue && durationUnit ? `${durationValue} ${durationUnit}` : "";

		await onCreate({
			progressNumber: (formData.get("progressNumber") as string) ?? "",
			durationText,
			medicines: (formData.get("medicines") as string) ?? "",
			therapies: (formData.get("therapies") as string) ?? "",
			patientResponse: (formData.get("patientResponse") as string) ?? "",
			whatsappScreenshot,
			audioFile,
		});

		setKey((prev: number) => prev + 1);
		setWhatsappScreenshot(null);
		setAudioFile(null);
		onCreated?.();
	};

	return (
		<form key={key} onSubmit={handleSubmit} className="space-y-4">
			<div className="space-y-1">
				<Label htmlFor="progressNumber">Progres</Label>
				<Input
					id="progressNumber"
					name="progressNumber"
					type="number"
					placeholder="Contoh: 1"
					min={0}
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
						placeholder="Contoh: 7"
						min={1}
						className="flex-1"
						disabled={isPending}
						required
					/>
					<Select name="durationUnit" defaultValue="Hari" disabled={isPending}>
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
					placeholder="Tulis resep/obat yang dianjurkan"
					className="min-h-20"
					disabled={isPending}
				/>
			</div>

			<div className="space-y-1">
				<Label htmlFor="therapies">Terapi</Label>
				<Textarea
					id="therapies"
					name="therapies"
					placeholder="Tulis terapi yang disarankan"
					className="min-h-20"
					disabled={isPending}
				/>
			</div>

			<div className="space-y-1">
				<Label htmlFor="patientResponse">Respon/Status</Label>
				<Textarea
					id="patientResponse"
					name="patientResponse"
					placeholder="Tulis respon pasien terhadap pengobatan/terapi"
					className="min-h-20"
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
					<p className="text-xs text-gray-500 truncate" title={audioFile.name}>
						{audioFile.name}
					</p>
				)}
			</div>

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
	);
}
