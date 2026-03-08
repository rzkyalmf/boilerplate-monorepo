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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { classDetailAtom, openEditClassAtom } from "@/context/atom";

import { updatePremiumClass } from "../action";

const LEVEL_OPTIONS = ["-", "Basic", "Medium", "Advance"];
const TYPE_CLASS_OPTIONS = ["Intensif", "Praktikum", "Tambahan"];

export const PremiumClassEditForm = () => {
	const [open, setOpen] = useAtom(openEditClassAtom);
	const [classDetail] = useAtom(classDetailAtom);
	const [isPending, startTransition] = useTransition();

	const [isInstallment, setIsInstallment] = useState(false);
	const [installmentPerMonth, setInstallmentPerMonth] = useState(0);
	const [installmentMonths, setInstallmentMonths] = useState(0);
	const [typeClass, setTypeClass] = useState<string>("");
	const [level, setLevel] = useState<string>("");

	useEffect(() => {
		if (classDetail) {
			setIsInstallment(classDetail.isInstallmentAvailable);
			setInstallmentPerMonth(classDetail.installmentPerMonth || 0);
			setInstallmentMonths(classDetail.installmentMonths || 0);
			setTypeClass(classDetail.typeClass || TYPE_CLASS_OPTIONS[0]);
			setLevel(classDetail.level || LEVEL_OPTIONS[0]);
		}
	}, [classDetail]);

	const handleEdit = (formData: FormData) => {
		formData.set("isInstallmentAvailable", isInstallment ? "true" : "false");

		startTransition(async () => {
			await updatePremiumClass(formData);
			setOpen(false);
		});
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent className="sm:max-w-[470px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Edit Kelas Intensif
					</DialogTitle>
				</DialogHeader>

				<form action={handleEdit}>
					{/* Informasi Dasar */}
					<div className="space-y-5">
						<input
							name="premiumClassId"
							defaultValue={classDetail?.id}
							type="hidden"
						/>

						<div className="space-y-1">
							<Label htmlFor="title">Judul Kelas</Label>
							<Input
								id="title"
								name="title"
								defaultValue={classDetail?.title}
								placeholder="Contoh: Kelas Thibbun Nabawi"
								required
							/>
						</div>

						<div className="space-y-1">
							<Label htmlFor="typeClass">Tipe Kelas</Label>
							<input type="hidden" name="typeClass" value={typeClass} />
							<Select value={typeClass} onValueChange={setTypeClass}>
								<SelectTrigger id="typeClass" className="w-full">
									<SelectValue placeholder="Pilih tipe kelas" />
								</SelectTrigger>
								<SelectContent>
									{TYPE_CLASS_OPTIONS.map((opt) => (
										<SelectItem key={opt} value={opt}>
											{opt}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-1">
							<Label htmlFor="level">Tingkat Kesulitan</Label>
							<input type="hidden" name="level" value={level} />
							<Select value={level} onValueChange={setLevel}>
								<SelectTrigger id="level" className="w-full">
									<SelectValue placeholder="Pilih level kelas" />
								</SelectTrigger>
								<SelectContent>
									{LEVEL_OPTIONS.map((opt) => (
										<SelectItem key={opt} value={opt}>
											{opt}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-1">
							<Label htmlFor="price">Harga Kelas</Label>
							<Input
								id="price"
								name="price"
								defaultValue={classDetail?.price}
								placeholder="Contoh: 2500000"
								required
								type="number"
							/>
						</div>
					</div>

					{/* Opsi Cicilan */}
					<div className="space-y-5 mt-10">
						<h4 className="text-sm font-semibold text-gray-700">
							Pengaturan Cicilan
						</h4>

						<div className="flex items-center gap-3">
							<Switch
								checked={isInstallment}
								onCheckedChange={setIsInstallment}
							/>
							<span className="text-sm text-gray-600">Tersedia Cicilan</span>
						</div>

						{isInstallment && (
							<>
								<div className="space-y-1">
									<Label htmlFor="installmentPerMonth">
										Angsuran Per Bulan
									</Label>
									<Input
										id="installmentPerMonth"
										name="installmentPerMonth"
										placeholder="Contoh: 500000"
										type="number"
										value={installmentPerMonth}
										onChange={(e) =>
											setInstallmentPerMonth(Number(e.target.value))
										}
									/>
								</div>

								<div className="space-y-1">
									<Label htmlFor="installmentMonths">
										Jumlah Bulan Cicilan
									</Label>
									<Input
										id="installmentMonths"
										name="installmentMonths"
										placeholder="Contoh: 3"
										type="number"
										value={installmentMonths}
										onChange={(e) =>
											setInstallmentMonths(Number(e.target.value))
										}
									/>
								</div>

								<div className="space-y-1">
									<Label>Total Cicilan</Label>
									<Input
										disabled
										readOnly
										value={installmentPerMonth * installmentMonths}
										placeholder="Total otomatis"
									/>
								</div>
							</>
						)}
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
