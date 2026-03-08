"use client";

import { useAtom } from "jotai";
import { useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lessonDetailAtom, openEditLessonAtom } from "@/context/atom";

import { updateLesson } from "../action";

export const LessonEditForm = () => {
	const [open, setOpen] = useAtom(openEditLessonAtom);
	const [lessonDetail] = useAtom(lessonDetailAtom);

	const [isPending, startTransition] = useTransition();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!open) {
			setErrorMessage(null);
		}
	}, [open]);

	const handleEdit = (formData: FormData) => {
		setErrorMessage(null);
		startTransition(async () => {
			const result = await updateLesson(formData);

			if (result.status === "error") {
				setErrorMessage(result.message);
				return;
			}

			setOpen(false);
		});
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent className="sm:max-w-[380px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Pelajaran
					</DialogTitle>
				</DialogHeader>

				<form action={handleEdit}>
					{/* Informasi Dasar */}
					<div className="space-y-5">
						<input
							name="lessonId"
							defaultValue={lessonDetail?.id}
							type="hidden"
						/>

						<div className="space-y-1">
							<Label htmlFor="index">Nomor/Index</Label>
							<Input
								id="index"
								name="index"
								type="number"
								defaultValue={lessonDetail?.index}
								required
							/>
						</div>

						<div className="space-y-1">
							<Label htmlFor="title">Nama Pelajaran</Label>
							<Input
								id="title"
								name="title"
								defaultValue={lessonDetail?.title}
								placeholder="Contoh: Pelajaran 1"
								required
							/>
							{errorMessage && (
								<p className="text-sm text-red-500">Nama pelajaran sudah ada</p>
							)}
						</div>

						<div className="space-y-1">
							<Label htmlFor="videoUrl">Video URL</Label>
							<Input
								id="videoUrl"
								name="videoUrl"
								defaultValue={lessonDetail?.videoUrl}
								placeholder="Contoh: kode video"
								required
							/>
						</div>

						{/* filePdf */}
						<div className="space-y-1">
							<Label htmlFor="filePdf">File Pdf</Label>
							<Input id="filePdf" name="filePdf" type="file" accept=".pdf" />
						</div>

						{/* time */}
						<div className="space-y-1">
							<Label htmlFor="time">Durasi</Label>
							<Input
								id="time"
								name="time"
								defaultValue={lessonDetail?.time}
								placeholder="Contoh: 30"
								required
							/>
						</div>

						<Button
							className="w-full mt-10"
							type="submit"
							disabled={isPending}
							isLoading={isPending}
						>
							Simpan
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};
