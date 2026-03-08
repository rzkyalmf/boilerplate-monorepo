import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@ithbi/ui/card";
import { useAtom } from "jotai";
import { CheckCircle2 } from "lucide-react";
import {
	type DiseaseData,
	useGetDiseases,
} from "@/features/mizaj-scanner/api/queries";
import {
	diagnosisMethodAtom,
	patientDataAtom,
	questionnaireAnswersAtom,
} from "@/features/mizaj-scanner/stores/diagnosis-store";

export const StepReview = () => {
	const { data: diseases } = useGetDiseases() as {
		data: DiseaseData[] | undefined;
	};
	const [patient] = useAtom(patientDataAtom);
	const [method] = useAtom(diagnosisMethodAtom);
	const [rawAnswers] = useAtom(questionnaireAnswersAtom);

	const answers = Array.isArray(rawAnswers) ? rawAnswers : [];

	/* =====================================================
     UI
  ===================================================== */

	return (
		<div className="max-w-3xl mx-auto space-y-6">
			{/* DATA PASIEN */}
			<Card>
				<CardHeader className="bg-muted/30 pb-4 border-b">
					<CardTitle className="flex items-center gap-2 text-base font-semibold">
						<CheckCircle2 className="w-4 h-4 text-green-600" />
						Data Pasien
					</CardTitle>
				</CardHeader>

				<CardContent className="space-y-4 pt-6 text-sm">
					<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
						<Info label="Nama" value={patient.name} />
						<Info label="Umur" value={`${patient.age} Tahun`} />
						<Info
							label="Jenis Kelamin"
							value={patient.gender === "MALE" ? "Laki-laki" : "Perempuan"}
						/>
						<Info label="WhatsApp" value={patient.whatsapp} />

						<Info
							label="Status Pernikahan"
							value={
								patient.maritalStatus === "MENIKAH"
									? "Menikah"
									: patient.maritalStatus === "LAJANG"
										? "Lajang"
										: patient.maritalStatus
							}
						/>

						{patient.maritalStatus === "MENIKAH" && (
							<Info label="Jumlah Anak" value={patient.childrenCount} />
						)}
						<Info label="Provinsi" value={patient.province} />
						<Info
							label="Metode"
							value={method === "SOAL" ? "Kuesioner" : "Tensi"}
						/>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
						<Section label="Keluhan Utama" value={patient.complaint} />
						<Section label="Pengobatan Sebelumnya" value={patient.treatment} />
					</div>

					<div className="pt-4 border-t">
						<p className="text-muted-foreground mb-1 text-xs">Penyakit Lain</p>
						{patient.diseases?.length ? (
							<ul className="font-medium space-y-1 text-xs list-disc list-inside">
								{patient.diseases.map((id) => {
									const diseaseName =
										diseases?.find((d) => d.id === id)?.name ?? "Memuat...";
									return <li key={id}>{diseaseName}</li>;
								})}
							</ul>
						) : (
							<p className="font-medium">-</p>
						)}
					</div>
				</CardContent>
			</Card>

			{/* JAWABAN */}
			{method === "SOAL" && (
				<Card>
					<CardHeader className="bg-muted/30 pb-4 border-b">
						<CardTitle className="flex items-center gap-2 text-base font-semibold">
							<CheckCircle2 className="w-4 h-4 text-blue-600" />
							Jawaban Kuesioner
						</CardTitle>
						<CardDescription className="mt-1!">
							Anda telah menjawab {answers.length} pertanyaan.
						</CardDescription>
					</CardHeader>
				</Card>
			)}

			{/* FILE UPLOAD PREVIEW */}
			{(patient.tonguePhoto instanceof File ||
				(patient.attachments && patient.attachments.length > 0)) && (
				<Card>
					<CardHeader className="bg-muted/30 pb-4 border-b">
						<CardTitle className="flex items-center gap-2 text-base font-semibold">
							<CheckCircle2 className="w-4 h-4 text-purple-600" />
							Dokumen Pendukung
						</CardTitle>
					</CardHeader>
					<CardContent className="pt-6 space-y-3">
						{/* Tongue Photo */}
						{patient.tonguePhoto instanceof File && (
							<div className="flex items-center justify-between p-3 border rounded-lg bg-background">
								<div>
									<p className="font-medium text-sm">Foto Lidah</p>
									<p className="text-xs text-muted-foreground">
										{patient.tonguePhoto.name} (
										{(patient.tonguePhoto.size / 1024 / 1024).toFixed(2)} MB)
									</p>
								</div>
							</div>
						)}

						{/* Attachments */}
						{patient.attachments?.map((file, index) =>
							file instanceof File ? (
								<div
									key={`${file.name}-${index}`}
									className="flex items-center justify-between p-3 border rounded-lg bg-background"
								>
									<div>
										<p className="font-medium text-sm">Lampiran {index + 1}</p>
										<p className="text-xs text-muted-foreground">
											{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
										</p>
									</div>
								</div>
							) : null,
						)}
						{/* WARNING NOTE */}
						<div className="mt-4! text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 p-3 rounded-md">
							⚠️ File hanya tersimpan sementara di browser. Jika halaman
							direfresh sebelum dikirim, file perlu diunggah ulang.
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
};

/* =====================================================
   SMALL REUSABLE COMPONENTS
===================================================== */

const Info = ({ label, value }: { label: string; value?: string | number }) => {
	const displayValue = value === "" || value === undefined ? "-" : value;

	return (
		<div>
			<p className="text-muted-foreground">{label}</p>
			<p className="font-medium">{displayValue}</p>
		</div>
	);
};

const Section = ({
	label,
	value,
}: {
	label: string;
	value?: string | null;
}) => (
	<div>
		<p className="text-muted-foreground mb-1">{label}</p>
		<p className="font-medium">{value || "-"}</p>
	</div>
);
