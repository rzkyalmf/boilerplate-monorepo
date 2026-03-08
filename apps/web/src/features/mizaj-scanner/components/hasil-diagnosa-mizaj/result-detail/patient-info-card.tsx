import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { User } from "lucide-react";
import type { MizajResultSummary } from "@/features/mizaj-scanner/api/queries";

const InfoItem = ({ label, value }: { label: string; value?: string }) => {
	if (!value) return null;
	return (
		<div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50">
			<div className="flex flex-col space-y-1 flex-1">
				<span className="text-xs text-muted-foreground tracking-wide">
					{label}
				</span>
				<span className="text-sm font-semibold text-foreground wrap-break-word">
					{value}
				</span>
			</div>
		</div>
	);
};

const censorName = (name: string) => {
	if (!name) return "";
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "";
	const first = parts[0][0]?.toUpperCase() ?? "";
	if (parts.length === 1) {
		return `${first}****`;
	}
	const second = parts[1][0]?.toUpperCase() ?? "";
	return `${first}**** ${second}****`;
};

const censorWhatsapp = (value?: string) => {
	if (!value) return "";
	const digits = value.replace(/\D/g, "");
	if (digits.length <= 2) return digits;
	return `${"*".repeat(digits.length - 4)}${digits.slice(-4)}`;
};

export const PatientInfoCard = ({ result }: { result: MizajResultSummary }) => {
	const genderLabel =
		result.patient.gender === "MALE" ? "Laki-laki" : "Perempuan";
	const maritalStatusLabel =
		result.patient.maritalStatus === "MENIKAH"
			? "Menikah"
			: result.patient.maritalStatus === "LAJANG"
				? "Lajang"
				: result.patient.maritalStatus;

	return (
		<Card className="overflow-hidden border-none shadow-lg ring-1 ring-border bg-card/50">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2 font-semibold">
					<User className="w-4 h-4 text-emerald-600" />
					<span>Informasi Pasien</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="grid grid-cols-2 gap-2 p-3">
				<InfoItem label="Nama" value={censorName(result.patient.name)} />
				<InfoItem label="Umur" value={`${result.patient.age} tahun`} />
				<InfoItem
					label="WhatsApp"
					value={censorWhatsapp(result.patient.whatsapp ?? "")}
				/>
				<InfoItem
					label="Tanggal Diagnosa"
					value={new Date(result.createdAt).toLocaleDateString("id-ID", {
						day: "numeric",
						month: "short",
						year: "numeric",
					})}
				/>
				<InfoItem label="ID" value={`#${result.slug}`} />
				<InfoItem
					label="Metode"
					value={result.method === "SOAL" ? "Kuesioner" : "Tensi"}
				/>
				<InfoItem label="Jenis Kelamin" value={genderLabel} />
				<InfoItem label="Status" value={maritalStatusLabel ?? undefined} />
				{maritalStatusLabel === "Menikah" && (
					<InfoItem
						label="Jumlah Anak"
						value={
							typeof result.patient.childrenCount === "number"
								? `${result.patient.childrenCount}`
								: undefined
						}
					/>
				)}
				<InfoItem label="Provinsi" value={result.patient.province ?? ""} />
				<InfoItem label="Musim" value={result.patient.season ?? ""} />
			</CardContent>
		</Card>
	);
};
