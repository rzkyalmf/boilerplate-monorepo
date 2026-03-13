import { PROVINCES } from "@ithbi/shared-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { User } from "lucide-react";
import type { ChangeEvent } from "react";

interface PatientFormCardProps {
	data: {
		name: string;
		age: number | string;
		gender: "MALE" | "FEMALE";
		mentor: string;
		whatsapp: string;
		province: string;
		season: string;
		maritalStatus: string;
		childrenCount: number | string;
		complaint: string;
		treatment: string;
	};
	onChange: (
		field:
			| "name"
			| "age"
			| "gender"
			| "whatsapp"
			| "province"
			| "season"
			| "maritalStatus"
			| "childrenCount"
			| "complaint"
			| "treatment",
		value: string | number,
	) => void;
}

export const PatientFormCard = ({ data, onChange }: PatientFormCardProps) => {
	return (
		<Card>
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<User className="w-4 h-4 text-yellow-600" />
					Data Pasien
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4 pt-6">
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-2">
						<Label htmlFor="name">Nama Pasien</Label>
						<Input
							id="name"
							value={data.name}
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								onChange("name", e.target.value)
							}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="age">Umur</Label>
						<Input
							id="age"
							type="number"
							value={data.age}
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								onChange("age", e.target.value)
							}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="gender">Jenis Kelamin</Label>
						<Select
							value={data.gender}
							onValueChange={(v: string) => onChange("gender", v)}
						>
							<SelectTrigger id="gender">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="MALE">Laki-laki</SelectItem>
								<SelectItem value="FEMALE">Perempuan</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="mentor">Pembimbing</Label>
						<Input id="mentor" disabled value={data.mentor} />
					</div>
					<div className="space-y-2">
						<Label htmlFor="whatsapp">WhatsApp</Label>
						<Input
							id="whatsapp"
							value={data.whatsapp}
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								onChange("whatsapp", e.target.value)
							}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="province">Provinsi</Label>
						<Select
							value={data.province}
							onValueChange={(v: string) => onChange("province", v)}
						>
							<SelectTrigger id="province">
								<SelectValue placeholder="Pilih Provinsi" />
							</SelectTrigger>
							<SelectContent>
								{PROVINCES.map((p: string) => (
									<SelectItem key={p} value={p}>
										{p}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="season">Musim</Label>
						<Select
							value={data.season}
							onValueChange={(v: string) => onChange("season", v)}
						>
							<SelectTrigger id="season">
								<SelectValue placeholder="Pilih Musim" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="PANAS">Musim Panas</SelectItem>
								<SelectItem value="GUGUR">Musim Gugur</SelectItem>
								<SelectItem value="DINGIN">Musim Dinign</SelectItem>
								<SelectItem value="SEMI">Musim Semi</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="maritalStatus">Status Pernikahan</Label>
						<Select
							value={data.maritalStatus}
							onValueChange={(v: string) => onChange("maritalStatus", v)}
						>
							<SelectTrigger id="maritalStatus">
								<SelectValue placeholder="Pilih Status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="MENIKAH">Menikah</SelectItem>
								<SelectItem value="LAJANG">Lajang</SelectItem>
							</SelectContent>
						</Select>
					</div>
					{data.maritalStatus === "MENIKAH" && (
						<div className="space-y-2">
							<Label htmlFor="childrenCount">Jumlah Anak</Label>
							<Input
								id="childrenCount"
								type="number"
								value={data.childrenCount}
								onChange={(e: ChangeEvent<HTMLInputElement>) =>
									onChange("childrenCount", e.target.value)
								}
							/>
						</div>
					)}
				</div>
				<div className="space-y-2">
					<Label htmlFor="complaint">Keluhan Utama</Label>
					<textarea
						id="complaint"
						className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
						value={data.complaint}
						onChange={(e) => onChange("complaint", e.target.value)}
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="treatment">Riwayat Pengobatan</Label>
					<textarea
						id="treatment"
						className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
						value={data.treatment}
						onChange={(e) => onChange("treatment", e.target.value)}
					/>
				</div>
			</CardContent>
		</Card>
	);
};
