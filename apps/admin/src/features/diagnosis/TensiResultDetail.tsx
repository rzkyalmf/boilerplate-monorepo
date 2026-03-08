import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Link } from "@tanstack/react-router";
import { Activity, ArrowLeft, Droplets, Heart } from "lucide-react";
import type { TensiResultDetailData } from "@/features/diagnosis/api/queries";

interface TensiResultDetailProps {
	result: TensiResultDetailData | null | undefined;
	isLoading?: boolean;
	backHref: string;
}

export function TensiResultDetail({
	result,
	isLoading = false,
	backHref,
}: TensiResultDetailProps) {
	if (isLoading) {
		return (
			<div className="rounded-lg border border-gray-100 bg-white p-6 text-sm text-gray-500">
				Memuat hasil tensi...
			</div>
		);
	}

	if (!result) {
		return (
			<div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
				<div className="bg-muted rounded-full p-6">
					<Activity className="w-10 h-10 text-muted-foreground" />
				</div>
				<div className="space-y-2">
					<h3 className="text-xl font-semibold text-foreground">
						Hasil tensi tidak ditemukan
					</h3>
					<p className="text-muted-foreground max-w-sm mx-auto">
						Mohon periksa kembali URL atau pastikan data tensi tersedia.
					</p>
				</div>
				<Button variant="outline" asChild>
					<Link to={backHref as never}>Kembali</Link>
				</Button>
			</div>
		);
	}

	const createdAt = new Date(result.createdAt).toLocaleDateString("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

	return (
		<div className="space-y-6 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-12">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b pb-6">
				<div>
					<h1 className="text-2xl font-semibold text-gray-900">
						{result.form.name}
					</h1>
					<div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
						<Badge variant="outline">{result.form.age} Tahun</Badge>
						<Badge variant="outline">
							{result.form.gender === "MALE" ? "Laki-laki" : "Perempuan"}
						</Badge>
						<span>•</span>
						<span>{createdAt}</span>
						<span>•</span>
						<span className="font-mono">#{result.slug}</span>
					</div>
				</div>
				<Button variant="outline" asChild>
					<Link to={backHref as never}>
						<ArrowLeft className="h-4 w-4 mr-2" />
						Kembali
					</Link>
				</Button>
			</div>

			<div className="grid gap-6 md:grid-cols-2">
				<Card className="border-none shadow-sm ring-1 ring-border">
					<CardHeader className="bg-muted/10 pb-4 border-b">
						<CardTitle className="text-base flex items-center gap-2">
							<Heart className="h-4 w-4 text-rose-500" />
							Pengukuran Tensi
						</CardTitle>
					</CardHeader>
					<CardContent className="p-4 space-y-3 text-sm text-gray-600">
						<div className="flex items-center justify-between">
							<span>Sistolik</span>
							<span className="font-semibold text-gray-900">
								{result.measurements.sistolik} mmHg
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span>Diastolik</span>
							<span className="font-semibold text-gray-900">
								{result.measurements.diastolik} mmHg
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span>Detak Jantung</span>
							<span className="font-semibold text-gray-900">
								{result.measurements.heartRate} bpm
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span>SpO2</span>
							<span className="font-semibold text-gray-900">
								{result.measurements.oxygenSaturation}%
							</span>
						</div>
					</CardContent>
				</Card>

				<Card className="border-none shadow-sm ring-1 ring-border">
					<CardHeader className="bg-muted/10 pb-4 border-b">
						<CardTitle className="text-base flex items-center gap-2">
							<Droplets className="h-4 w-4 text-blue-500" />
							Formula Tensi
						</CardTitle>
					</CardHeader>
					<CardContent className="p-4 space-y-3 text-sm text-gray-600">
						<p className="text-gray-900 font-semibold">
							{result.formula?.name ?? "-"}
						</p>
						<p className="text-sm text-muted-foreground">
							Resep yang digunakan untuk hasil tensi ini.
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
