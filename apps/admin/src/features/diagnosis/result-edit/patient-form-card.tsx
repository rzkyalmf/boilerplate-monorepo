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
import { Textarea } from "@ithbi/ui/textarea";
import { User } from "lucide-react";
import { PROVINCES } from "@/features/diagnosis/types";

interface PatientFormCardProps {
	data: {
		name: string;
		age: number;
		gender: "MALE" | "FEMALE";
		mentor: string;
		whatsapp: string;
		province: string;
		season: string;
		maritalStatus: string;
		childrenCount: number;
		complaint: string;
		treatment: string;
	};
	onChange: (field: keyof PatientFormCardProps["data"], value: string) => void;
}

export const PatientFormCard = ({ data, onChange }: PatientFormCardProps) => {
	return (
		<Card className="border">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<User className="w-4 h-4 text-blue-600" />
					Informasi Pasien
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6 pt-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="space-y-2">
						<Label htmlFor="name">Nama</Label>
						<Input
							id="name"
							value={data.name}
							onChange={(e) => onChange("name", e.target.value)}
							placeholder="Nama pasien"
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="age">Umur</Label>
						<Input
							id="age"
							type="number"
							min={1}
							value={data.age}
							onChange={(e) => onChange("age", e.target.value)}
						/>
					</div>
					<div className="space-y-2">
						<Label>Jenis Kelamin</Label>
						<Select
							value={data.gender}
							onValueChange={(v) => onChange("gender", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih gender" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="MALE">Laki-laki</SelectItem>
								<SelectItem value="FEMALE">Perempuan</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="mentor">Pembimbing</Label>
						<Input
							id="mentor"
							value={data.mentor}
							onChange={(e) => onChange("mentor", e.target.value)}
							placeholder="Nama mentor"
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="whatsapp">WhatsApp</Label>
						<Input
							id="whatsapp"
							value={data.whatsapp}
							onChange={(e) => onChange("whatsapp", e.target.value)}
							placeholder="08xxxx"
						/>
					</div>
					<div className="space-y-2">
						<Label>Provinsi</Label>
						<Select
							value={data.province}
							onValueChange={(v) => onChange("province", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih provinsi" />
							</SelectTrigger>
							<SelectContent>
								{PROVINCES.map((p) => (
									<SelectItem key={p} value={p}>
										{p}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label>Musim</Label>
						<Select
							value={data.season}
							onValueChange={(v) => onChange("season", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih musim" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="PANAS">Panas</SelectItem>
								<SelectItem value="GUGUR">Gugur</SelectItem>
								<SelectItem value="DINGIN">Dingin</SelectItem>
								<SelectItem value="SEMI">Semi</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label>Status Pernikahan</Label>
						<Select
							value={data.maritalStatus}
							onValueChange={(v) => onChange("maritalStatus", v)}
						>
							<SelectTrigger>
								<SelectValue placeholder="Pilih status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="LAJANG">Lajang</SelectItem>
								<SelectItem value="MENIKAH">Menikah</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor="childrenCount">Jumlah Anak</Label>
						<Input
							id="childrenCount"
							type="number"
							min={0}
							value={data.childrenCount}
							onChange={(e) => onChange("childrenCount", e.target.value)}
							disabled={data.maritalStatus !== "MENIKAH"}
						/>
					</div>
				</div>
				<div className="space-y-2">
					<Label htmlFor="complaint">Keluhan</Label>
					<Textarea
						id="complaint"
						value={data.complaint}
						onChange={(e) => onChange("complaint", e.target.value)}
						className="min-h-[80px]"
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="treatment">Riwayat Pengobatan</Label>
					<Textarea
						id="treatment"
						value={data.treatment}
						onChange={(e) => onChange("treatment", e.target.value)}
						className="min-h-[80px]"
					/>
				</div>
			</CardContent>
		</Card>
	);
};
