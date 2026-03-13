import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@ithbi/ui/command";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@ithbi/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@ithbi/ui/select";
import { Textarea } from "@ithbi/ui/textarea";
import { useAtom } from "jotai";
import {
	Check,
	ChevronsUpDown,
	FileText,
	Image as ImageIcon,
	Info,
	UploadCloud,
	User,
	X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import {
	type DiseaseData,
	useGetDiseases,
} from "@/features/mizaj-scanner/api/queries";
import {
	diagnosisStepAtom,
	type PatientData,
	patientDataAtom,
	patientSchema,
} from "@/features/mizaj-scanner/stores/diagnosis-store";
import { PROVINCES } from "../../../../../../packages/shared-utils/src/types";

export const StepPatient = () => {
	const { data: diseases } = useGetDiseases() as {
		data: DiseaseData[] | undefined;
	};

	const [patient, setPatient] = useAtom(patientDataAtom);
	const [isDiseaseComboboxOpen, setIsDiseaseComboboxOpen] = useState(false);

	const [, setStep] = useAtom(diagnosisStepAtom);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const attachments = patient.attachments ?? [];
	const selectedDiseases = patient.diseases ?? [];

	/* =====================================================
     GENERIC FIELD UPDATE (TYPE SAFE)
  ===================================================== */

	const updateField = <K extends keyof PatientData>(
		field: K,
		value: PatientData[K],
	) => {
		setPatient((prev) => ({
			...prev,
			[field]: value,
		}));

		// clear error
		if (errors[field as string]) {
			setErrors((prev) => {
				const copy = { ...prev };
				delete copy[field as string];
				return copy;
			});
		}
	};

	/* =====================================================
     VALIDATION
  ===================================================== */

	const handleNext = () => {
		const result = patientSchema.safeParse(patient);

		if (!result.success) {
			const formatted: Record<string, string> = {};
			result.error.issues.forEach((issue) => {
				const key = issue.path[0];
				if (key) formatted[key as string] = issue.message;
			});

			setErrors(formatted);
			toast.error("Mohon lengkapi data dengan benar");
			return;
		}

		setStep((prev) => prev + 1);
	};

	/* =====================================================
     FILE HANDLERS
  ===================================================== */

	const handleTonguePhoto = (file?: File) => {
		if (!file) return;

		if (file.size > 2 * 1024 * 1024) {
			toast.error("Ukuran file maksimal 2MB");
			return;
		}

		updateField("tonguePhoto", file);
	};

	const handleAttachments = (files: FileList | null) => {
		if (!files) return;

		if (files.length > 3) {
			toast.error("Maksimal 3 file");
			return;
		}

		const valid: File[] = [];

		for (let i = 0; i < files.length; i++) {
			if (files[i].size > 2 * 1024 * 1024) {
				toast.error(`File ${files[i].name} terlalu besar`);
				return;
			}
			valid.push(files[i]);
		}

		updateField("attachments", valid);
	};

	// =====================================================
	// DISEASE SELECTION
	// =====================================================

	const toggleDisease = (diseaseId: string) => {
		setPatient((prev) => {
			const prevSelected = prev.diseases ?? [];
			const nextSelected = prevSelected.includes(diseaseId)
				? prevSelected.filter((id) => id !== diseaseId)
				: [...prevSelected, diseaseId];

			return {
				...prev,
				diseases: nextSelected,
			};
		});

		if (errors.diseases) {
			setErrors((prev) => {
				const copy = { ...prev };
				delete copy.diseases;
				return copy;
			});
		}
	};

	/* =====================================================
     UI
  ===================================================== */

	return (
		<div className="space-y-6">
			{/* FORM GRID */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* LEFT COLUMN */}
				<Card>
					<CardHeader className="bg-muted/30 pb-4 border-b">
						<CardTitle className="flex items-center gap-2 text-base font-semibold">
							<User className="w-5 h-5 text-green-600" />
							Data Diri Pasien
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4 pt-6">
						{/* NAME */}
						<div className="space-y-2">
							<Label>Nama Lengkap</Label>
							<Input
								placeholder="cth. John Doe"
								value={patient.name}
								onChange={(e) => updateField("name", e.target.value)}
								className={errors.name ? "border-destructive" : ""}
							/>
							{errors.name && (
								<p className="text-xs text-destructive">{errors.name}</p>
							)}
						</div>

						{/* AGE + GENDER */}
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label>Umur</Label>
								<Input
									type="number"
									placeholder="cth. 35"
									value={patient.age || ""}
									onChange={(e) => updateField("age", Number(e.target.value))}
									className={errors.age ? "border-destructive" : ""}
								/>
								{errors.age && (
									<p className="text-xs text-destructive">{errors.age}</p>
								)}
							</div>

							<div className="space-y-2">
								<Label>Jenis Kelamin</Label>
								<Select
									value={patient.gender}
									onValueChange={(val) =>
										updateField("gender", val as PatientData["gender"])
									}
								>
									<SelectTrigger
										className={errors.gender ? "border-destructive" : ""}
									>
										<SelectValue placeholder="Pilih Jenis Kelamin" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="MALE">Laki-laki</SelectItem>
										<SelectItem value="FEMALE">Perempuan</SelectItem>
									</SelectContent>
								</Select>
								{errors.gender && (
									<p className="text-xs text-destructive">{errors.gender}</p>
								)}
							</div>
						</div>

						{/* WHATSAPP */}
						<div className="space-y-2">
							<Label>WhatsApp</Label>
							<Input
								placeholder="cth. 081234567890"
								value={patient.whatsapp}
								onChange={(e) => updateField("whatsapp", e.target.value)}
								className={errors.whatsapp ? "border-destructive" : ""}
							/>
							{errors.whatsapp && (
								<p className="text-xs text-destructive">{errors.whatsapp}</p>
							)}
						</div>

						{/* COMPLAINT */}
						<div className="space-y-2">
							<Label>Keluhan Utama</Label>
							<Textarea
								placeholder="Jelaskan keluhan utama yang Anda rasakan..."
								value={patient.complaint || ""}
								onChange={(e) => updateField("complaint", e.target.value)}
								className={errors.complaint ? "border-destructive" : ""}
							/>
							{errors.complaint && (
								<p className="text-xs text-destructive">{errors.complaint}</p>
							)}
						</div>

						{/* TREATMENT */}
						<div className="space-y-2">
							<Label>Pengobatan Sebelumnya</Label>
							<Textarea
								placeholder="Jelaskan riwayat pengobatan atau obat yang pernah dikonsumsi..."
								value={patient.treatment || ""}
								onChange={(e) => updateField("treatment", e.target.value)}
								className={errors.treatment ? "border-destructive" : ""}
							/>
							{errors.treatment && (
								<p className="text-xs text-destructive">{errors.treatment}</p>
							)}
						</div>
					</CardContent>
				</Card>

				{/* RIGHT COLUMN */}
				<div className="space-y-6">
					<Card>
						<CardHeader className="bg-muted/30 pb-4 border-b">
							<CardTitle className="flex items-center gap-2 text-base font-semibold">
								<Info className="w-5 h-5 text-yellow-500" />
								Informasi Tambahan
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4 pt-6">
							{/* SEASON + PROVINCE */}
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label>Musim</Label>
									<Select
										value={patient.season || ""}
										onValueChange={(val) => updateField("season", val)}
									>
										<SelectTrigger
											className={errors.season ? "border-destructive" : ""}
										>
											<SelectValue placeholder="Pilih Musim" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="SEMI">Musim Semi</SelectItem>
											<SelectItem value="PANAS">Musim Panas</SelectItem>
											<SelectItem value="HUJAN">Musim Hujan</SelectItem>
											<SelectItem value="KEMARAU">Musim Kemarau</SelectItem>
										</SelectContent>
									</Select>
									{errors.season && (
										<p className="text-xs text-destructive">{errors.season}</p>
									)}
								</div>

								<div className="space-y-2">
									<Label>Provinsi</Label>
									<Select
										value={patient.province}
										onValueChange={(val) => updateField("province", val)}
									>
										<SelectTrigger
											className={errors.province ? "border-destructive" : ""}
										>
											<SelectValue placeholder="Pilih Provinsi" />
										</SelectTrigger>
										<SelectContent>
											{PROVINCES.map((p) => (
												<SelectItem key={p} value={p}>
													{p}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									{errors.province && (
										<p className="text-xs text-destructive">
											{errors.province}

											{errors.province}
										</p>
									)}
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label>Status Pernikahan</Label>
									<Select
										value={patient.maritalStatus || ""}
										onValueChange={(val) => {
											updateField("maritalStatus", val);
											if (val !== "MENIKAH") updateField("childrenCount", 0);
										}}
									>
										<SelectTrigger
											className={
												errors.maritalStatus ? "border-destructive" : ""
											}
										>
											<SelectValue placeholder="Pilih Status" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="MENIKAH">Menikah</SelectItem>
											<SelectItem value="LAJANG">Lajang</SelectItem>
										</SelectContent>
									</Select>
									{errors.maritalStatus && (
										<p className="text-xs text-destructive">
											{errors.maritalStatus}
										</p>
									)}
								</div>

								{patient.maritalStatus === "MENIKAH" ? (
									<div className="space-y-2">
										<Label>Jumlah Anak</Label>
										<Input
											type="number"
											min={0}
											value={patient.childrenCount ?? ""}
											onChange={(e) =>
												updateField("childrenCount", Number(e.target.value))
											}
											className={
												errors.childrenCount ? "border-destructive" : ""
											}
										/>
										{errors.childrenCount && (
											<p className="text-xs text-destructive">
												{errors.childrenCount}
											</p>
										)}
									</div>
								) : (
									<div />
								)}
							</div>

							{/* DISEASES */}
							<div className="space-y-2">
								<Label>Penyakit Terkait (opsional)</Label>
								<Popover
									open={isDiseaseComboboxOpen}
									onOpenChange={setIsDiseaseComboboxOpen}
								>
									<PopoverTrigger asChild>
										<Button
											variant="outline"
											role="combobox"
											className={`w-full justify-between font-normal ${
												errors.diseases ? "border-destructive" : ""
											}`}
										>
											{selectedDiseases.length > 0
												? `${selectedDiseases.length} penyakit dipilih`
												: "Pilih penyakit..."}
											<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
										</Button>
									</PopoverTrigger>
									<PopoverContent className="w-(--radix-popover-trigger-width) p-0">
										<Command>
											<CommandInput placeholder="Cari penyakit..." />
											<CommandList>
												<CommandEmpty>Tidak ada penyakit.</CommandEmpty>
												<CommandGroup>
													{diseases?.map((d) => (
														<CommandItem
															key={d.id}
															value={d.name}
															onSelect={() => toggleDisease(d.id)}
														>
															<Check
																className={`mr-2 h-4 w-4 ${
																	selectedDiseases.includes(d.id)
																		? "opacity-100"
																		: "opacity-0"
																}`}
															/>
															{d.name}
														</CommandItem>
													))}
												</CommandGroup>
											</CommandList>
										</Command>
									</PopoverContent>
								</Popover>
								{selectedDiseases.length > 0 && (
									<div className="flex flex-wrap gap-2 pt-2">
										{selectedDiseases.map((id) => {
											const disease = diseases?.find((d) => d.id === id);
											return disease ? (
												<Badge
													key={id}
													variant="secondary"
													className="flex items-center gap-1"
												>
													{disease.name}
													<button
														type="button"
														onClick={() => toggleDisease(id)}
														className="rounded-full hover:bg-muted-foreground/20 transition-colors"
													>
														<X className="h-3 w-3" />
													</button>
												</Badge>
											) : null;
										})}
									</div>
								)}
								{errors.diseases && (
									<p className="text-xs text-destructive pt-2">
										{errors.diseases}
									</p>
								)}
							</div>
						</CardContent>
					</Card>

					{/* FILE UPLOAD */}
					<Card>
						<CardHeader className="bg-muted/30 pb-4 border-b">
							<CardTitle className="flex items-center gap-2 text-base font-semibold">
								<UploadCloud className="w-5 h-5 text-blue-600" />
								Dokumen Pendukung (opsional)
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4 pt-6">
							{/* Tongue Photo */}
							<div className="space-y-2">
								<Label
									htmlFor="tongue-photo"
									className="text-xs text-muted-foreground"
								>
									Foto Lidah (max 2MB)
								</Label>
								<Input
									id="tongue-photo"
									type="file"
									accept="image/*"
									onChange={(e) => handleTonguePhoto(e.target.files?.[0])}
									className={`text-xs ${errors.tonguePhoto ? "border-destructive" : ""}`}
								/>
								{patient.tonguePhoto && (
									<div className="flex items-center gap-2 text-xs pt-1 text-foreground">
										<ImageIcon className="w-4 h-4 text-primary" />
										<span className="truncate">{patient.tonguePhoto.name}</span>
									</div>
								)}
								{errors.tonguePhoto && (
									<p className="text-xs text-destructive">
										{errors.tonguePhoto}
									</p>
								)}
							</div>

							{/* Attachments */}
							<div className="space-y-2">
								<Label
									htmlFor="attachments"
									className="text-xs text-muted-foreground"
								>
									Lampiran Lain (max 3 file, @2MB)
								</Label>
								<Input
									id="attachments"
									type="file"
									multiple
									accept="image/*,application/pdf"
									onChange={(e) => handleAttachments(e.target.files)}
									className={`text-xs ${errors.attachments ? "border-destructive" : ""}`}
								/>
								{attachments.length > 0 && (
									<div className="space-y-2 pt-1">
										{attachments.map((file, index) => (
											<div
												key={`${file.name}-${index}`}
												className="flex items-center justify-between text-xs border p-2 rounded-md bg-background"
											>
												<div className="flex items-center gap-2 truncate">
													<FileText className="w-4 h-4 text-primary shrink-0" />
													<span className="truncate">{file.name}</span>
												</div>
												<button
													type="button"
													onClick={() => {
														const updated = [...attachments];
														updated.splice(index, 1);
														updateField("attachments", updated);
													}}
													className="p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
												>
													<X className="w-3 h-3" />
												</button>
											</div>
										))}
									</div>
								)}
								{errors.attachments && (
									<p className="text-xs text-destructive">
										{errors.attachments}
									</p>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
			{/* This button is visually hidden but used by the WizardLayout to trigger validation */}
			<Button
				id="step-patient-next-button"
				onClick={handleNext}
				className="hidden"
			>
				Next
			</Button>
		</div>
	);
};
