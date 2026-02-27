import {
	Baby,
	Cloud,
	Heart,
	Leaf,
	MapPin,
	Phone,
	Snowflake,
	Sun,
	User,
	UserCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoItem } from "./info-item";

interface PatientInfoCardProps {
	patient: {
		gender?: string | null;
		mentor?: string | null;
		whatsapp?: string | null;
		season?: string | null;
		province?: string | null;
		maritalStatus?: string | null;
		childrenCount?: number | null;
	};
}

export const PatientInfoCard = ({ patient }: PatientInfoCardProps) => {
	return (
		<Card className="overflow-hidden border-none shadow-sm ring-1 ring-border bg-card/50">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<User className="w-4 h-4 text-primary" />
					Data Pasien
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4 space-y-1">
				<InfoItem
					label="Jenis Kelamin"
					value={patient.gender === "MALE" ? "Laki-laki" : "Perempuan"}
					icon={User}
				/>
				<InfoItem
					label="Pembimbing"
					value={patient.mentor || "-"}
					icon={UserCheck}
				/>
				{patient.whatsapp && (
					<InfoItem label="WhatsApp" value={patient.whatsapp} icon={Phone} />
				)}
				{patient.season && (
					<InfoItem
						label="Musim"
						value={
							patient.season === "PANAS"
								? "Musim Panas"
								: patient.season === "GUGUR"
									? "Musim Gugur"
									: patient.season === "DINGIN"
										? "Musim Dingin"
										: patient.season === "SEMI"
											? "Musim Semi"
											: patient.season
						}
						icon={
							patient.season === "PANAS"
								? Sun
								: patient.season === "GUGUR"
									? Cloud
									: patient.season === "DINGIN"
										? Snowflake
										: Leaf
						}
					/>
				)}
				{patient.province && (
					<InfoItem label="Provinsi" value={patient.province} icon={MapPin} />
				)}
				{patient.maritalStatus && (
					<InfoItem
						label="Status Pernikahan"
						value={patient.maritalStatus === "MENIKAH" ? "Menikah" : "Lajang"}
						icon={Heart}
					/>
				)}
				{patient.maritalStatus === "MENIKAH" &&
					patient.childrenCount !== undefined &&
					patient.childrenCount !== null && (
						<InfoItem
							label="Jumlah Anak"
							value={patient.childrenCount.toString()}
							icon={Baby}
						/>
					)}
			</CardContent>
		</Card>
	);
};
