import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { useState } from "react";
import { useGrantUserPoints } from "@/features/users/api/mutations";

type GrantPointsDialogProps = {
	email: string;
};

export function GrantPointsDialog({ email }: GrantPointsDialogProps) {
	const [open, setOpen] = useState(false);
	const [amountPoints, setAmountPoints] = useState(0);
	const grantPoints = useGrantUserPoints();

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!amountPoints || amountPoints <= 0) return;
		grantPoints.mutate(
			{ email, amountPoints },
			{
				onSuccess: () => {
					setOpen(false);
					setAmountPoints(0);
				},
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button size="sm" variant="outline">
					Tambah Poin
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-[420px]">
				<DialogHeader>
					<DialogTitle className="text-center text-xl">Tambah Poin</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="grant-email">Email User</Label>
						<Input
							id="grant-email"
							value={email}
							readOnly
							className="bg-gray-50"
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="grant-points">Jumlah Poin</Label>
						<Input
							id="grant-points"
							type="number"
							min={1}
							value={amountPoints || ""}
							onChange={(event) => setAmountPoints(Number(event.target.value))}
							placeholder="Masukkan jumlah poin"
							required
						/>
					</div>
					<Button
						type="submit"
						className="w-full"
						disabled={grantPoints.isPending || amountPoints <= 0}
						isLoading={grantPoints.isPending}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
