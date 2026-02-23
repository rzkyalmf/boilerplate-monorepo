import { Link, useRouter } from "@tanstack/react-router";
import parse from "html-react-parser";
import {
	Activity,
	ArrowLeft,
	Baby,
	Calendar,
	CheckCircle2,
	Cloud,
	Edit,
	FileText,
	Heart,
	Info,
	Leaf,
	MapPin,
	MessageCircle,
	MessageCircleMore,
	Phone,
	Pill,
	Snowflake,
	Stethoscope,
	Sun,
	User,
	UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/features/auth/api/queries";
import type { DiagnosisResultDetailData } from "../api/queries";

interface DiagnosisResultDetailProps {
	result: DiagnosisResultDetailData | null | undefined;
	isLoading?: boolean;
}

// Helper to render HTML content safely
const RenderHTML = ({ content }: { content: string | null }) => {
	if (!content) return null;
	return (
		<div className="prose prose-sm max-w-none text-muted-foreground prose-headings:font-semibold prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary hover:prose-a:underline">
			{parse(content)}
		</div>
	);
};

// Helper for info items
const InfoItem = ({
	label,
	value,
	icon: Icon,
}: {
	label: string;
	value: React.ReactNode;
	icon?: React.ElementType;
}) => (
	<div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50">
		{Icon && (
			<div className="mt-0.5 p-1.5 bg-primary/10 rounded-md text-primary">
				<Icon className="w-4 h-4" />
			</div>
		)}
		<div className="flex flex-col space-y-1 flex-1">
			<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
				{label}
			</span>
			<span className="text-sm font-semibold text-foreground break-words">
				{value}
			</span>
		</div>
	</div>
);

export function DiagnosisResultDetail({
	result,
	isLoading = false,
}: DiagnosisResultDetailProps) {
	const _router = useRouter();
	const { data: userRes } = useMe();
	const mentorName = userRes?.data?.name ?? "Pembimbing";

	if (isLoading) {
		return (
			<div className="space-y-6 w-full max-w-7xl mx-auto">
				<div className="grid gap-6 md:grid-cols-3">
					<Skeleton className="h-96 w-full rounded-xl" />
					<Skeleton className="h-96 w-full rounded-xl" />
					<Skeleton className="h-96 w-full rounded-xl" />
				</div>
			</div>
		);
	}

	if (!result) {
		return (
			<div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
				<div className="bg-muted rounded-full p-6">
					<FileText className="w-10 h-10 text-muted-foreground" />
				</div>
				<div className="space-y-2">
					<h3 className="text-xl font-semibold text-foreground">
						Hasil diagnosis tidak ditemukan
					</h3>
					<p className="text-muted-foreground max-w-sm mx-auto">
						Mohon periksa kembali URL atau pastikan data diagnosis yang Anda
						cari tersedia.
					</p>
				</div>
				<Button variant="outline" asChild>
					<Link to="/mizaj-scanner">Kembali ke Scanner</Link>
				</Button>
			</div>
		);
	}

	const { patient, diagnosis, method, createdAt, slug } = result;

	return (
		<div className="space-y-8 w-full max-w-[1400px] mx-auto px-4 sm:px-6 pb-12">
			{/* Header Section */}
			<div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center border-b pb-7">
				<div className="flex items-center gap-4">
					<Button variant="outline" size="icon" asChild>
						<Link to="/history">
							<ArrowLeft className="h-4 w-4" />
						</Link>
					</Button>
					<div>
						<h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
							{patient.name}
							<Badge variant="outline" className="text-sm font-normal px-2.5">
								{patient.age} Tahun
							</Badge>
						</h1>
						<div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
							<span className="flex items-center gap-1.5">
								<Calendar className="w-4 h-4" />
								{new Date(createdAt).toLocaleDateString("id-ID", {
									day: "numeric",
									month: "long",
									year: "numeric",
								})}
							</span>
							<span>•</span>
							<span className="font-mono bg-muted px-2 py-0.5 rounded text-xs font-medium">
								#{slug}
							</span>
						</div>
					</div>
				</div>
				<div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center w-full md:w-auto">
					<Badge
						variant="secondary"
						className="text-sm px-4 py-1.5 h-auto font-medium rounded-full w-fit"
					>
						Metode: {method}
					</Badge>
					<div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
						{/* <Button
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							asChild
						>
							<Link
								to={`/history/${slug}/formula` as any}
								search={{ method: method } as any}
							>
								<TestTube2 className="h-4 w-4 mr-2" />
								Formula
							</Link>
						</Button>
						<Button
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							asChild
						>
							<Link
								to={`/history/${slug}/note` as any}
								search={{ method: method } as any}
							>
								<NotebookPen className="h-4 w-4 mr-2" />
								Catatan
							</Link>
						</Button> */}
						<Button
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							asChild
						>
							<a href={`/history/${slug}/edit`}>
								<Edit className="h-4 w-4 mr-2" />
								Edit
							</a>
						</Button>
						<Button
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							asChild
						>
							<a
								href={`https://wa.me/${patient.whatsapp || ""}?text=${encodeURIComponent(
									`Assalamualaikum, saya ${mentorName} ingin menindaklanjuti hasil diagnosis Analisa Mizaj Scanner Anda (ID: ${slug}). Mohon konfirmasi bimbingan memperbaiki Gaya hidup lanjutan yg bisa saya terapkan untuk lebih sehat.`,
								)}`}
								target="_blank"
								rel="noopener noreferrer"
							>
								<MessageCircleMore className="h-4 w-4 mr-2" />
								WA
							</a>
						</Button>
					</div>
				</div>
			</div>

			{/* Main Content Grid - 3 Columns Layout */}
			<div className="grid gap-6 grid-cols-1 lg:grid-cols-12 items-start">
				{/* Column 1: Patient Info (Width: 3/12 - 25%) - Left Sidebar */}
				<div className="lg:col-span-3 space-y-6">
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
								<InfoItem
									label="WhatsApp"
									value={patient.whatsapp}
									icon={Phone}
								/>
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
								<InfoItem
									label="Provinsi"
									value={patient.province}
									icon={MapPin}
								/>
							)}
							{patient.maritalStatus && (
								<InfoItem
									label="Status Pernikahan"
									value={
										patient.maritalStatus === "MENIKAH" ? "Menikah" : "Lajang"
									}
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

					{/* Attachments Section */}
					{(Boolean(patient.tonguePhotoPath) ||
						(patient.attachmentPaths?.length ?? 0) > 0) && (
						<Card className="border-none shadow-sm ring-1 ring-border">
							<CardHeader className="pb-3 border-b bg-muted/10">
								<CardTitle className="text-base font-semibold flex items-center gap-2">
									<FileText className="w-4 h-4 text-primary" />
									Lampiran
								</CardTitle>
							</CardHeader>
							<CardContent className="p-4 space-y-3">
								{patient.tonguePhotoPath && (
									<Button
										variant="outline"
										className="w-full justify-start h-auto py-3 px-4 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all group"
										asChild
									>
										<a
											href={
												patient.tonguePhotoPath.startsWith("http")
													? patient.tonguePhotoPath
													: `${import.meta.env.VITE_S3_URL}/${patient.tonguePhotoPath}`
											}
											target="_blank"
											rel="noopener noreferrer"
										>
											<div className="p-1.5 bg-blue-100 rounded-md mr-3 group-hover:bg-blue-200 transition-colors">
												<FileText className="w-4 h-4 text-blue-600" />
											</div>
											<div className="flex flex-col items-start">
												<span className="font-medium text-sm">Foto Lidah</span>
												<span className="text-xs text-muted-foreground group-hover:text-blue-500">
													Klik untuk melihat
												</span>
											</div>
										</a>
									</Button>
								)}
								{patient.attachmentPaths?.map((p: string, idx: number) => {
									const href = p.startsWith("http")
										? p
										: `${import.meta.env.VITE_S3_URL}/${p}`;
									const label =
										p.split("/").pop() ?? `Lampiran ${String(idx + 1)}`;
									return (
										<Button
											key={p}
											variant="ghost"
											className="w-full justify-start h-auto py-2 px-3 text-sm font-normal border border-dashed hover:border-solid hover:bg-muted"
											asChild
										>
											<a href={href} target="_blank" rel="noopener noreferrer">
												<FileText className="w-4 h-4 mr-2 text-muted-foreground" />
												<span className="truncate">{label}</span>
											</a>
										</Button>
									);
								})}
							</CardContent>
						</Card>
					)}
				</div>

				{/* Column 2: Analysis Result (Width: 5/12 - 41.6%) - Middle, Largest Content */}
				<div className="lg:col-span-5 space-y-6">
					<Card className="border-none shadow-lg ring-1 ring-border/50 overflow-hidden sticky top-6 h-fit">
						<div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-background p-6 border-b border-emerald-100 dark:border-emerald-900/50">
							<div className="flex flex-col gap-4">
								<div className="space-y-1.5">
									<div className="flex items-center gap-2">
										<span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
										<span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
											Hasil Analisis
										</span>
									</div>
									<h2 className="text-2xl font-bold text-foreground tracking-tight">
										{diagnosis.mizajCategory.type}
									</h2>
								</div>

								<div className="flex items-start gap-3 bg-white/80 dark:bg-black/40 p-4 rounded-xl border border-emerald-100/50 dark:border-emerald-900/30 backdrop-blur-sm shadow-sm">
									<div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg flex-shrink-0 mt-0.5">
										<Stethoscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
									</div>
									<div>
										<p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">
											Indikasi Klinis
										</p>
										<p className="text-base font-semibold text-foreground leading-snug">
											{diagnosis.indication.type}
										</p>
									</div>
								</div>
							</div>
						</div>

						<CardContent className="p-0 max-h-[calc(100vh-250px)] overflow-y-auto custom-scrollbar">
							<div className="p-6 space-y-8">
								<div className="space-y-4">
									<div className="flex items-center gap-2 pb-3 border-b border-border/50">
										<div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/50 rounded-md">
											<Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
										</div>
										<h3 className="font-semibold text-foreground">
											Penjelasan Mizaj
										</h3>
									</div>
									<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
										<RenderHTML content={diagnosis.mizajCategory.details} />
									</div>
								</div>

								<div className="space-y-4">
									<div className="flex items-center gap-2 pb-3 border-b border-border/50">
										<div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-md">
											<Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
										</div>
										<h3 className="font-semibold text-foreground">
											Penjelasan Indikasi
										</h3>
									</div>
									<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
										<RenderHTML content={diagnosis.indication.details} />
									</div>
								</div>

								{/* Rekomendasi Obat moved to Column 3 */}

								{/* Resep (diseaseDetails) moved to Column 3 */}
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Column 3: Complaints & History (Width: 4/12 - 33.3%) - Right, Larger than Sidebar */}
				<div className="lg:col-span-4 space-y-6">
					{/* Complaints */}
					{patient.complaint && (
						<Card className="border-none shadow-sm ring-1 ring-border">
							<CardHeader className="bg-muted/10 pb-4 border-b">
								<CardTitle className="text-base flex items-center gap-2">
									<MessageCircle className="w-4 h-4 text-orange-500" />
									Keluhan Pasien
								</CardTitle>
							</CardHeader>
							<CardContent className="p-4">
								<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
									{patient.complaint}
								</p>
							</CardContent>
						</Card>
					)}

					{/* Treatment History */}
					{patient.treatment && (
						<Card className="border-none shadow-sm ring-1 ring-border">
							<CardHeader className="bg-muted/10 pb-4 border-b">
								<CardTitle className="text-base flex items-center gap-2">
									<Pill className="w-4 h-4 text-blue-500" />
									Riwayat Pengobatan
								</CardTitle>
							</CardHeader>
							<CardContent className="p-4">
								<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
									{patient.treatment}
								</p>
							</CardContent>
						</Card>
					)}

					{/* Diseases */}
					{Array.isArray(patient.diseases) && patient.diseases.length > 0 && (
						<Card className="border-none shadow-sm ring-1 ring-border">
							<CardHeader className="bg-muted/10 pb-4 border-b">
								<CardTitle className="text-base flex items-center gap-2">
									<Activity className="w-4 h-4 text-red-500" />
									<span>Penyakit Terkait</span>
									<Badge variant="secondary" className="ml-auto">
										{patient.diseases.length}
									</Badge>
								</CardTitle>
							</CardHeader>
							<CardContent className="p-4">
								<div className="flex flex-wrap gap-2">
									{patient.diseases.map((name: string) => (
										<Badge
											key={name}
											variant="outline"
											className="px-3 py-1.5 text-sm font-normal bg-red-50 text-red-700 border-red-100 hover:bg-red-100 transition-colors"
										>
											{name}
										</Badge>
									))}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Rekomendasi Obat & Resep Combined Card */}
					{(diagnosis.diseaseFormulas || diagnosis.diseaseDetails) && (
						<Card className="border-none shadow-sm ring-1 ring-border overflow-hidden">
							<CardHeader className="bg-muted/10 pb-4 border-b">
								<CardTitle className="text-base flex items-center gap-2">
									<CheckCircle2 className="w-4 h-4 text-emerald-500" />
									Rekomendasi & Penanganan
								</CardTitle>
							</CardHeader>
							<CardContent className="p-0">
								{diagnosis.diseaseFormulas && (
									<div className="p-5 border-b border-border/50 bg-amber-50/30 dark:bg-amber-950/10">
										<h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-400">
											<Pill className="w-3.5 h-3.5" />
											Rekomendasi Obat
										</h4>
										<p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
											{diagnosis.diseaseFormulas}
										</p>
									</div>
								)}

								{diagnosis.diseaseDetails && (
									<div className="p-5 bg-emerald-50/30 dark:bg-emerald-950/10">
										<h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
											<FileText className="w-3.5 h-3.5" />
											Detail Resep
										</h4>
										<RenderHTML content={diagnosis.diseaseDetails} />
									</div>
								)}
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}
