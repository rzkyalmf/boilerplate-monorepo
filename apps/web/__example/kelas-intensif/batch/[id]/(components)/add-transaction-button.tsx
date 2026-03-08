"use client";

import { useActionState, useState } from "react";

import { createBatchTransactionByEmail } from "@/app/(platform)/(register-class)/pilih-kelas/action";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface AddTransactionButtonProps {
	batchPremiumClassId: string;
}

export function AddTransactionButton({
	batchPremiumClassId,
}: AddTransactionButtonProps) {
	const [open, setOpen] = useState(false);
	const [paymentPlan, setPaymentPlan] = useState<"FULL" | "INSTALLMENT">(
		"FULL",
	);
	const [state, formAction, pending] = useActionState(
		createBatchTransactionByEmail,
		{ status: "", message: "" },
	);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button size="sm" variant="outline">
					Tambah Transaksi
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Tambah Transaksi</DialogTitle>
					<DialogDescription>
						Masukkan email pengguna untuk menambahkan transaksi ke batch ini.
					</DialogDescription>
				</DialogHeader>
				<form
					action={(formData) => {
						formAction(formData);
						// Biarkan dialog tetap terbuka untuk menampilkan status
					}}
					className="space-y-4"
				>
					<input
						type="hidden"
						name="batchPremiumClassId"
						value={batchPremiumClassId}
					/>

					<div className="space-y-2">
						<Label htmlFor="email">Email Pengguna</Label>
						<Input
							id="email"
							name="email"
							type="email"
							placeholder="nama@example.com"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="paymentPlan">Jenis Pembayaran</Label>
						<div className="flex items-center gap-2">
							<Switch
								id="paymentPlan"
								checked={paymentPlan === "INSTALLMENT"}
								onCheckedChange={(val) =>
									setPaymentPlan(val ? "INSTALLMENT" : "FULL")
								}
							/>
							<span className="text-sm text-gray-500">
								{paymentPlan === "INSTALLMENT" ? "Cicilan" : "Full"}
							</span>
						</div>
						<input type="hidden" name="paymentPlan" value={paymentPlan} />
					</div>

					{state.status && (
						<p
							className={
								state.status === "success"
									? "text-green-600 text-sm"
									: "text-red-600 text-sm"
							}
						>
							{state.message}
						</p>
					)}
					<div className="flex items-center justify-end gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={() => setOpen(false)}
						>
							Batal
						</Button>
						<Button type="submit" size="sm" disabled={pending}>
							{pending ? "Memproses..." : "Tambah"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
