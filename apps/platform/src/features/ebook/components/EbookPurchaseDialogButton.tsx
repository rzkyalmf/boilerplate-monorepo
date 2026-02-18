import { useState } from "react";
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
import { currencyFormat } from "@/lib/currency-format";
import { useRequestEbook } from "../api/mutations";

interface EbookPurchaseDialogButtonProps {
	slugOrId: string;
	price: number;
	uniqueCode?: string | null;
	disabled?: boolean;
}

export function EbookPurchaseDialogButton({
	slugOrId,
	price,
	uniqueCode,
	disabled,
}: EbookPurchaseDialogButtonProps) {
	const [open, setOpen] = useState(false);
	const { mutate: requestEbook, isPending } = useRequestEbook();

	const uniqueCodeNumber = uniqueCode?.match(/^\d+$/)
		? Number(uniqueCode)
		: null;
	const totalTransfer =
		uniqueCodeNumber && Number.isFinite(uniqueCodeNumber)
			? price + uniqueCodeNumber
			: price;

	const paymentBankName =
		import.meta.env.VITE_EBOOK_PAYMENT_BANK_NAME ??
		"Bank Syariah Indonesia (BSI)";
	const paymentAccountNumber =
		import.meta.env.VITE_EBOOK_PAYMENT_ACCOUNT_NUMBER ?? "777-777-7777";
	const paymentAccountHolder =
		import.meta.env.VITE_EBOOK_PAYMENT_ACCOUNT_HOLDER ?? "ITHBI";

	if (disabled) {
		return null;
	}

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.currentTarget;
		const fileInput = form.elements.namedItem(
			"paymentProof",
		) as HTMLInputElement;

		if (fileInput.files && fileInput.files.length > 0) {
			requestEbook(
				{
					slugOrId,
					paymentProof: fileInput.files[0],
				},
				{
					onSuccess: () => {
						setOpen(false);
					},
				},
			);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button type="button" className="w-full">
					Request Akses
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upload Bukti Pembayaran</DialogTitle>
					<DialogDescription>
						Upload bukti pembayaran berupa gambar (maks. 2MB).
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="rounded-md border p-3 text-sm text-gray-700 space-y-2">
						<div className="flex items-center justify-between gap-3">
							<span>Harga</span>
							<span className="font-semibold">{currencyFormat(price)}</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span>Kode unik</span>
							<span className="font-semibold">{uniqueCode ?? "-"}</span>
						</div>
						<div className="flex items-center justify-between gap-3 border-t pt-2">
							<span>Total transfer</span>
							<span className="font-semibold">
								{currencyFormat(totalTransfer)}
							</span>
						</div>
					</div>

					<div className="rounded-md border p-3 text-sm text-gray-700 space-y-2">
						<div className="font-medium">
							Pastikan transfer ke rekening yang tertera di bawah ini:
						</div>
						<div className="flex items-center justify-between gap-3">
							<span>Bank</span>
							<span className="font-semibold">{paymentBankName}</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span>No. Rekening</span>
							<span className="font-semibold">{paymentAccountNumber}</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span>Atas Nama</span>
							<span className="font-semibold">{paymentAccountHolder}</span>
						</div>
						<div className="text-xs text-gray-500">
							Pastikan nominal transfer sesuai total di atas (harga + kode
							unik).
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor={`paymentProof-${slugOrId}`}>Bukti Pembayaran</Label>
						<Input
							id={`paymentProof-${slugOrId}`}
							name="paymentProof"
							type="file"
							accept="image/*"
							required
						/>
					</div>

					<div className="flex items-center justify-end gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={() => setOpen(false)}
						>
							Batal
						</Button>
						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? "Memproses..." : "Kirim"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
