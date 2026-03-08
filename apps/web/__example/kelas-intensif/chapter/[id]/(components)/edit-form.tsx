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
import { chapterDetailAtom, openEditChapterAtom } from "@/context/atom";

import { updateChapter } from "../action";

export const ChapterEditForm = () => {
	const [open, setOpen] = useAtom(openEditChapterAtom);
	const [chapterDetail] = useAtom(chapterDetailAtom);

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
			const result = await updateChapter(formData);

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
						Edit Chapter
					</DialogTitle>
				</DialogHeader>

				<form action={handleEdit}>
					{/* Informasi Dasar */}
					<div className="space-y-5">
						<input
							name="chapterId"
							defaultValue={chapterDetail?.id}
							type="hidden"
						/>

						<div className="space-y-1">
							<Label htmlFor="index">Nomor/Index</Label>
							<Input
								id="index"
								name="index"
								type="number"
								defaultValue={chapterDetail?.index}
								required
							/>
							{errorMessage && (
								<p className="text-sm text-red-500">Nomor/index sudah ada</p>
							)}
						</div>
						<div className="space-y-1">
							<Label htmlFor="title">Nama Bab/Chapter</Label>
							<Input
								id="title"
								name="title"
								defaultValue={chapterDetail?.title}
								placeholder="Contoh: BAB 1: Ruqyah & Fasdhu"
								required
							/>
							{errorMessage && (
								<p className="text-sm text-red-500">Nama chapter sudah ada</p>
							)}
						</div>
					</div>

					<Button
						className="w-full mt-10"
						type="submit"
						disabled={isPending}
						isLoading={isPending}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
};
