import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { Textarea } from "@ithbi/ui/textarea";
import { useEffect, useState } from "react";
import type { EbookAdminItem } from "@/features/ebook/api/queries";

type EbookFormDialogProps = {
	mode: "create" | "edit";
	open: boolean;
	onOpenChange: (open: boolean) => void;
	initialData?: EbookAdminItem | null;
	onSubmit: (payload: {
		title: string;
		description?: string | null;
		price: number;
		author?: string | null;
		pages?: number | null;
		publishYear?: number | null;
		filePdf?: File | null;
		samplePdf?: File | null;
		cover?: File | null;
	}) => void;
	isSubmitting?: boolean;
};

export function EbookFormDialog({
	mode,
	open,
	onOpenChange,
	initialData,
	onSubmit,
	isSubmitting,
}: EbookFormDialogProps) {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [price, setPrice] = useState("");
	const [author, setAuthor] = useState("");
	const [pages, setPages] = useState("");
	const [publishYear, setPublishYear] = useState("");
	const [filePdf, setFilePdf] = useState<File | null>(null);
	const [samplePdf, setSamplePdf] = useState<File | null>(null);
	const [cover, setCover] = useState<File | null>(null);

	useEffect(() => {
		if (!open) return;
		setTitle(initialData?.title ?? "");
		setDescription(initialData?.description ?? "");
		setPrice(initialData?.price ? String(initialData.price) : "");
		setAuthor(initialData?.author ?? "");
		setPages(
			typeof initialData?.pages === "number" ? String(initialData.pages) : "",
		);
		setPublishYear(
			typeof initialData?.publishYear === "number"
				? String(initialData.publishYear)
				: "",
		);
		setFilePdf(null);
		setSamplePdf(null);
		setCover(null);
	}, [open, initialData]);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit({
			title,
			description: description ? description : null,
			price: Number(price),
			author: author ? author : null,
			pages: pages ? Number(pages) : null,
			publishYear: publishYear ? Number(publishYear) : null,
			filePdf,
			samplePdf,
			cover,
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[560px]">
				<DialogHeader>
					<DialogTitle className="text-center text-2xl">
						{mode === "create" ? "Tambah Ebook" : "Edit Ebook"}
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<Label htmlFor="ebook-title">Judul Ebook</Label>
						<Input
							id="ebook-title"
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							placeholder="Contoh: Panduan Thibbun Nabawi"
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="ebook-description">Deskripsi</Label>
						<Textarea
							id="ebook-description"
							value={description}
							onChange={(event) => setDescription(event.target.value)}
							placeholder="Deskripsi singkat ebook"
						/>
					</div>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="ebook-price">Harga</Label>
							<Input
								id="ebook-price"
								type="number"
								value={price}
								onChange={(event) => setPrice(event.target.value)}
								placeholder="Contoh: 150000"
								required
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="ebook-author">Penulis</Label>
							<Input
								id="ebook-author"
								value={author}
								onChange={(event) => setAuthor(event.target.value)}
								placeholder="Contoh: Ust. Ahmad"
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="ebook-pages">Jumlah Halaman</Label>
							<Input
								id="ebook-pages"
								type="number"
								value={pages}
								onChange={(event) => setPages(event.target.value)}
								placeholder="Contoh: 120"
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="ebook-year">Tahun Terbit</Label>
							<Input
								id="ebook-year"
								type="number"
								value={publishYear}
								onChange={(event) => setPublishYear(event.target.value)}
								placeholder="Contoh: 2025"
							/>
						</div>
					</div>
					<div className="space-y-2">
						<Label htmlFor="ebook-file">File PDF</Label>
						<Input
							id="ebook-file"
							type="file"
							accept="application/pdf"
							onChange={(event) => setFilePdf(event.target.files?.[0] ?? null)}
							required={mode === "create"}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="ebook-sample">Sample PDF</Label>
						<Input
							id="ebook-sample"
							type="file"
							accept="application/pdf"
							onChange={(event) =>
								setSamplePdf(event.target.files?.[0] ?? null)
							}
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="ebook-cover">Cover</Label>
						<Input
							id="ebook-cover"
							type="file"
							accept="image/*"
							onChange={(event) => setCover(event.target.files?.[0] ?? null)}
						/>
					</div>

					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !title || !price}
						isLoading={isSubmitting}
					>
						Simpan
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
