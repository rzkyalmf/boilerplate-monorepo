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
import type { LessonListItem } from "@/features/courses/api/queries";

type LessonFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: LessonListItem | null;
	onSubmit: (payload: {
		title: string;
		videoUrl: string;
		time: number;
		index: number;
		filePdf?: File | null;
	}) => void;
	isSubmitting?: boolean;
};

export function LessonFormDialog({
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: LessonFormDialogProps) {
	const [title, setTitle] = useState("");
	const [videoUrl, setVideoUrl] = useState("");
	const [time, setTime] = useState(0);
	const [index, setIndex] = useState(1);
	const [filePdf, setFilePdf] = useState<File | null>(null);

	useEffect(() => {
		if (!open) return;
		setTitle(initialData?.title ?? "");
		setVideoUrl(initialData?.videoUrl ?? "");
		setTime(initialData?.time ?? 0);
		setIndex(initialData?.index ?? 1);
		setFilePdf(null);
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({
			title,
			videoUrl,
			time: Number(time),
			index: Number(index),
			filePdf,
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[420px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Pelajaran
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="lesson-index">Nomor/Index</Label>
						<Input
							id="lesson-index"
							type="number"
							value={index}
							onChange={(event) => setIndex(Number(event.target.value))}
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="lesson-title">Nama Pelajaran</Label>
						<Input
							id="lesson-title"
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							placeholder="Contoh: Pelajaran 1"
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="lesson-video-url">Video URL</Label>
						<Input
							id="lesson-video-url"
							value={videoUrl}
							onChange={(event) => setVideoUrl(event.target.value)}
							placeholder="Contoh: kode video"
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="lesson-file-pdf">File PDF</Label>
						<Input
							id="lesson-file-pdf"
							type="file"
							accept="application/pdf"
							onChange={(event) => setFilePdf(event.target.files?.[0] ?? null)}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="lesson-time">Durasi</Label>
						<Input
							id="lesson-time"
							type="number"
							value={time}
							onChange={(event) => setTime(Number(event.target.value))}
							placeholder="Contoh: 30"
							required
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !title || !videoUrl}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
