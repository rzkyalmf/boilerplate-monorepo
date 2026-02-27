import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMe } from "@/features/auth/api/queries";
import { useCreateFreeMizajCode } from "../../api/mutations";

export function CreateCodeForm() {
	const { data: user } = useMe();
	const { mutate: createCode, isPending } = useCreateFreeMizajCode();
	const [points, setPoints] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const pointsValue = Number(points);

		if (!pointsValue || pointsValue <= 0) {
			return;
		}

		createCode(
			{ points: pointsValue },
			{
				onSuccess: () => {
					setPoints("");
				},
			},
		);
	};

	return (
		<div className="w-full max-w-xl mx-auto space-y-6">
			<div className="bg-white p-6 rounded-xl border drop-shadow-md">
				<div className="mb-6 text-center">
					<p className="text-sm text-gray-500 mb-1">Poin Anda Saat Ini</p>
					<h3 className="text-3xl font-bold text-primary">
						{user?.data?.points || 0}
					</h3>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="points">Alokasikan Points</Label>
						<Input
							id="points"
							name="points"
							type="number"
							min={1}
							max={user?.data?.points || 0}
							placeholder="Masukkan jumlah points"
							required
							value={points}
							onChange={(e) => setPoints(e.target.value)}
							disabled={isPending}
						/>
						<p className="text-xs text-muted-foreground">
							Jumlah poin yang akan dialokasikan ke kode akses ini.
						</p>
					</div>

					<div className="flex gap-2">
						<Button type="submit" disabled={isPending} className="w-full">
							{isPending ? "Membuat..." : "Buat Kode Akses"}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
