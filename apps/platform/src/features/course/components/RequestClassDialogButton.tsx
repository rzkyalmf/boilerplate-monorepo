import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { Label } from "@ithbi/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMe } from "@/features/auth/api/queries";
import { useRequestPremiumClassAccess } from "@/features/course/api/mutations";
import {
	useBatchPremiumClassesByClassId,
	useClassAccess,
	usePremiumClasses,
} from "@/features/course/api/queries";

type RequestClassDialogButtonProps = {
	typeClass: "Intensif" | "Praktikum" | "Tambahan";
	buttonLabel?: string;
};

export function RequestClassDialogButton({
	typeClass,
	buttonLabel = "Request Akses Kelas",
}: RequestClassDialogButtonProps) {
	const [open, setOpen] = useState(false);
	const [classId, setClassId] = useState("");
	const [batchPremiumClassId, setBatchPremiumClassId] = useState("");
	const [paymentPlan, setPaymentPlan] = useState<"FULL" | "INSTALLMENT">(
		"FULL",
	);

	const { data: classAccess } = useClassAccess();
	const { data: meData } = useMe();
	const { data: classes, isLoading: isClassesLoading } = usePremiumClasses();
	const { data: batches, isLoading: isBatchLoading } =
		useBatchPremiumClassesByClassId(classId);
	const { mutate: requestAccess, isPending } = useRequestPremiumClassAccess();

	const ownedKeys = useMemo(() => {
		return new Set(
			(classAccess ?? [])
				.map((item) => `${item.title ?? ""}|${item.level ?? ""}`)
				.filter((key) => key !== "|"),
		);
	}, [classAccess]);

	const filteredClasses = useMemo(() => {
		return (classes ?? []).filter((item) => item.typeClass === typeClass);
	}, [classes, typeClass]);

	const selectedClass = useMemo(() => {
		return filteredClasses.find((item) => item.id === classId);
	}, [filteredClasses, classId]);

	const activeBatches = useMemo(() => {
		const items = batches ?? [];
		return items.filter(
			(
				batch,
			): batch is Extract<
				NonNullable<(typeof items)[number]>,
				{ batchActive: boolean }
			> =>
				typeof batch === "object" &&
				batch !== null &&
				"batchActive" in batch &&
				Boolean(batch.batchActive),
		);
	}, [batches]);

	useEffect(() => {
		if (
			!selectedClass?.isInstallmentAvailable &&
			paymentPlan === "INSTALLMENT"
		) {
			setPaymentPlan("FULL");
		}
	}, [selectedClass, paymentPlan]);

	useEffect(() => {
		if (!classId) {
			setBatchPremiumClassId("");
			return;
		}
		if (activeBatches.length === 1) {
			setBatchPremiumClassId(activeBatches[0].batchPremiumClassId);
			return;
		}
		if (
			batchPremiumClassId &&
			!activeBatches.some(
				(batch) => batch.batchPremiumClassId === batchPremiumClassId,
			)
		) {
			setBatchPremiumClassId("");
		}
	}, [classId, activeBatches, batchPremiumClassId]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const email = meData?.data?.email;

		if (!selectedClass || !batchPremiumClassId) {
			toast.error("Lengkapi pilihan kelas dan batch");
			return;
		}

		if (!email) {
			toast.error("Email akun tidak ditemukan");
			return;
		}

		const installmentMonths =
			paymentPlan === "INSTALLMENT"
				? (selectedClass.installmentMonths ?? 1)
				: undefined;

		requestAccess(
			{
				email,
				batchPremiumClassId,
				paymentPlan,
				installmentMonths,
			},
			{
				onSuccess: () => {
					setOpen(false);
					setClassId("");
					setBatchPremiumClassId("");
					setPaymentPlan("FULL");
				},
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button type="button">{buttonLabel}</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Request Akses Kelas {typeClass}</DialogTitle>
					<DialogDescription>
						Pilih kelas dan batch yang ingin kamu ikuti.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="class">Kelas</Label>
						<Select
							value={classId}
							onValueChange={(value) => {
								setClassId(value);
								setBatchPremiumClassId("");
							}}
							disabled={isClassesLoading}
						>
							<SelectTrigger id="class">
								<SelectValue placeholder="Pilih kelas" />
							</SelectTrigger>
							<SelectContent>
								{filteredClasses.map((item) => {
									const key = `${item.title ?? ""}|${item.level ?? ""}`;
									const isOwned = ownedKeys.has(key);
									return (
										<SelectItem
											key={item.id}
											value={item.id}
											disabled={isOwned}
										>
											{item.title} {item.level ? `- ${item.level}` : null}
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-2">
						<Label htmlFor="batch">Batch</Label>
						<Select
							value={batchPremiumClassId}
							onValueChange={(value) => setBatchPremiumClassId(value)}
							disabled={
								!classId || isBatchLoading || activeBatches.length === 0
							}
						>
							<SelectTrigger id="batch">
								<SelectValue
									placeholder={
										activeBatches.length === 0
											? "Batch tidak tersedia"
											: "Pilih batch"
									}
								/>
							</SelectTrigger>
							<SelectContent>
								{activeBatches.map((batch) => (
									<SelectItem
										key={batch.batchPremiumClassId}
										value={batch.batchPremiumClassId}
									>
										{batch.batchName}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-2">
						<Label>Jenis Pembayaran</Label>
						<div className="flex items-center gap-4">
							<label className="flex items-center gap-2">
								<input
									type="radio"
									name="paymentPlanRadio"
									value="FULL"
									checked={paymentPlan === "FULL"}
									onChange={() => setPaymentPlan("FULL")}
								/>
								<span>Full</span>
							</label>
							<label className="flex items-center gap-2">
								<input
									type="radio"
									name="paymentPlanRadio"
									value="INSTALLMENT"
									checked={paymentPlan === "INSTALLMENT"}
									onChange={() => setPaymentPlan("INSTALLMENT")}
									disabled={!selectedClass?.isInstallmentAvailable}
								/>
								<span
									className={
										!selectedClass?.isInstallmentAvailable
											? "text-gray-400"
											: ""
									}
								>
									Cicilan
								</span>
							</label>
						</div>
					</div>

					<div className="flex items-center justify-end gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => setOpen(false)}
						>
							Batal
						</Button>
						<Button
							type="submit"
							disabled={
								isPending ||
								!meData?.data?.email ||
								!classId ||
								!batchPremiumClassId ||
								activeBatches.length === 0
							}
						>
							{isPending ? "Memproses..." : "Submit Request"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
