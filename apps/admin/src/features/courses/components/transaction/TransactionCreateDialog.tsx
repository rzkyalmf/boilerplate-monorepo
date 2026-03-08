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
import { useEffect, useState } from "react";

type TransactionCreateDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (payload: {
		email: string;
		paymentPlan: "FULL" | "INSTALLMENT";
		installmentMonths?: number;
	}) => void;
	isSubmitting?: boolean;
};

export function TransactionCreateDialog({
	open,
	onOpenChange,
	onSubmit,
	isSubmitting,
}: TransactionCreateDialogProps) {
	const [email, setEmail] = useState("");
	const [paymentPlan, setPaymentPlan] = useState<"FULL" | "INSTALLMENT">(
		"FULL",
	);
	const [installmentMonths, setInstallmentMonths] = useState(0);

	useEffect(() => {
		if (!open) return;
		setEmail("");
		setPaymentPlan("FULL");
		setInstallmentMonths(0);
	}, [open]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({
			email,
			paymentPlan,
			installmentMonths:
				paymentPlan === "INSTALLMENT" && installmentMonths > 0
					? installmentMonths
					: undefined,
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[420px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						Tambah Transaksi
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="transaction-email">Email Peserta</Label>
						<Input
							id="transaction-email"
							type="email"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
							placeholder="nama@email.com"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="payment-plan">Metode Bayar</Label>
						<Select
							value={paymentPlan}
							onValueChange={(value) =>
								setPaymentPlan(value as "FULL" | "INSTALLMENT")
							}
						>
							<SelectTrigger id="payment-plan">
								<SelectValue placeholder="Pilih metode bayar" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="FULL">Full</SelectItem>
								<SelectItem value="INSTALLMENT">Cicilan</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{paymentPlan === "INSTALLMENT" && (
						<div className="space-y-2">
							<Label htmlFor="installment-months">Jumlah Bulan</Label>
							<Input
								id="installment-months"
								type="number"
								min={1}
								value={installmentMonths}
								onChange={(event) =>
									setInstallmentMonths(Number(event.target.value))
								}
								placeholder="Contoh: 6"
							/>
						</div>
					)}

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !email}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
