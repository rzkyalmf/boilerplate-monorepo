import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { useQueries } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useUpsertContentLink } from "@/features/content/api/mutations";
import { api } from "@/lib/api";

type ContentField = {
	key:
		| "PLATFORM_GUIDE_VIDEO"
		| "ADMIN_GUIDE_VIDEO"
		| "MIZAJ_SCANNER_GUIDE_VIDEO"
		| "LANDING_CLASS_BASIC"
		| "LANDING_CLASS_PENGANTAR"
		| "LANDING_CLASS_ADVANCE"
		| "ADMIN_WHATSAPP";
	label: string;
	description: string;
	placeholder: string;
};

const contentFields: ContentField[] = [
	{
		key: "PLATFORM_GUIDE_VIDEO",
		label: "Video Panduan Platform",
		description: "URL embed video panduan di dashboard platform.",
		placeholder: "https://www.youtube.com/embed/...",
	},
	{
		key: "ADMIN_GUIDE_VIDEO",
		label: "Video Panduan Admin",
		description: "URL embed video panduan di dashboard admin.",
		placeholder: "https://www.youtube.com/embed/...",
	},
	{
		key: "MIZAJ_SCANNER_GUIDE_VIDEO",
		label: "Video Panduan Mizaj Scanner",
		description: "URL embed video panduan halaman mizaj scanner.",
		placeholder: "https://www.youtube.com/embed/...",
	},
	{
		key: "LANDING_CLASS_PENGANTAR",
		label: "Landing Kelas Pengantar",
		description: "URL landing page untuk kelas pengantar.",
		placeholder: "https://...",
	},
	{
		key: "LANDING_CLASS_BASIC",
		label: "Landing Kelas Basic",
		description: "URL landing page untuk kelas basic.",
		placeholder: "https://...",
	},
	{
		key: "LANDING_CLASS_ADVANCE",
		label: "Landing Kelas Advance",
		description: "URL landing page untuk kelas advance.",
		placeholder: "https://...",
	},
	{
		key: "ADMIN_WHATSAPP",
		label: "WhatsApp Admin",
		description: "Nomor WhatsApp admin tanpa tanda + (contoh: 628123...).",
		placeholder: "628123456789",
	},
];

export const Route = createFileRoute("/(dashboard)/_layout/content/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [values, setValues] = useState<Record<string, string>>({});
	const [savedAt, setSavedAt] = useState<Record<string, number>>({});
	const upsert = useUpsertContentLink();

	const contentQueries = useQueries({
		queries: contentFields.map((field) => ({
			queryKey: ["content-link", field.key],
			queryFn: async () => {
				const { data, error } = await api.api.v1.public
					.content({ key: field.key })
					.get();
				if (error) {
					throw new Error("Gagal memuat tautan konten");
				}
				return data?.data as { key: ContentField["key"]; url: string } | null;
			},
		})),
	});

	const isLoading = contentQueries.some((item) => item.isLoading);
	const hasError = contentQueries.some((item) => item.isError);

	useEffect(() => {
		const nextValues: Record<string, string> = {};
		contentQueries.forEach((item, index) => {
			const field = contentFields[index];
			if (item.data?.url && field) {
				nextValues[field.key] = item.data.url;
			}
		});
		setValues((prev) => ({ ...nextValues, ...prev }));
	}, [contentQueries]);

	const handleChange = (key: string, value: string) => {
		setValues((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const handleSave = async (key: ContentField["key"]) => {
		const url = values[key]?.trim();
		if (!url) {
			return;
		}
		await upsert.mutateAsync({ key, url });
		setSavedAt((prev) => ({ ...prev, [key]: Date.now() }));
	};

	return (
		<main className="min-h-full bg-white p-6">
			<div className="max-w-3xl mx-auto space-y-8">
				<div className="space-y-2">
					<h1 className="text-2xl font-semibold text-gray-900">
						Pengelolaan Konten
					</h1>
					<p className="text-gray-600">
						Atur tautan video panduan, landing page, dan WhatsApp admin.
					</p>
				</div>

				{isLoading ? (
					<p className="text-gray-500">Memuat data konten...</p>
				) : null}

				{hasError ? (
					<p className="text-gray-500">
						Gagal memuat data konten. Pastikan Anda memiliki akses admin.
					</p>
				) : null}

				<div className="space-y-6">
					{contentFields.map((field) => (
						<div
							key={field.key}
							className="rounded-xl border border-gray-200 bg-white p-5 space-y-4"
						>
							<div className="space-y-1">
								<Label className="text-base font-semibold text-gray-900">
									{field.label}
								</Label>
								<p className="text-sm text-gray-500">{field.description}</p>
							</div>

							<Input
								value={values[field.key] ?? ""}
								placeholder={field.placeholder}
								onChange={(event) =>
									handleChange(field.key, event.target.value)
								}
							/>

							<div className="flex items-center gap-3">
								<Button
									onClick={() => handleSave(field.key)}
									disabled={upsert.isPending}
								>
									{upsert.isPending ? "Menyimpan..." : "Simpan"}
								</Button>
								{savedAt[field.key] ? (
									<span className="text-xs text-emerald-600">Tersimpan</span>
								) : null}
							</div>
						</div>
					))}
				</div>
			</div>
		</main>
	);
}
