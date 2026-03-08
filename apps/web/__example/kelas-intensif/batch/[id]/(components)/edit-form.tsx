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
import { batchDetailAtom, openEditBatchAtom } from "@/context/atom";

import { updateBatch } from "../action";

export const BatchEditForm = () => {
	const [open, setOpen] = useAtom(openEditBatchAtom);
	const [batchDetail] = useAtom(batchDetailAtom);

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
			const result = await updateBatch(formData);

			if (result.status === "error") {
				setErrorMessage(result.message); // tampilkan pesan error
				return;
			}

			setOpen(false);
		});
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent className="sm:max-w-[380px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">Edit Batch</DialogTitle>
				</DialogHeader>

				<form action={handleEdit}>
					{/* Informasi Dasar */}
					<div className="space-y-5">
						<input
							name="batchId"
							defaultValue={batchDetail?.batchId}
							type="hidden"
						/>

						<input
							name="premiumClassId"
							defaultValue={batchDetail?.batchPremiumClassId}
							type="hidden"
						/>

						<div className="space-y-1">
							<Label htmlFor="title">Nama Batch</Label>
							<Input
								id="batchName"
								name="batchName"
								defaultValue={batchDetail?.batchName}
								placeholder="Contoh: Batch 1"
								required
							/>
							{errorMessage && (
								<p className="text-sm text-red-500">Nama batch sudah ada</p>
							)}
						</div>

						<div className="space-y-1">
							<Label htmlFor="title">Waktu</Label>
							<Input
								id="date"
								name="date"
								defaultValue={batchDetail?.date}
								placeholder="Contoh: 1 Jan - 28 Feb 2023"
								required
							/>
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
