import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import toast from "react-hot-toast";
import {
	useCreateEbook,
	useDeleteEbook,
	useGenerateEbookSignedUrl,
	useToggleEbookActive,
	useUpdateEbook,
} from "@/features/ebook/api/mutations";
import {
	type EbookAdminItem,
	useEbooksAdmin,
} from "@/features/ebook/api/queries";
import { EbookFormDialog } from "@/features/ebook/components/EbookFormDialog";
import { EbookTable } from "@/features/ebook/components/EbookTable";

export const Route = createFileRoute("/(dashboard)/_layout/ebook/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [openCreate, setOpenCreate] = useState(false);
	const [editingEbook, setEditingEbook] = useState<EbookAdminItem | null>(null);

	const { data: ebooks, isLoading, isError, error } = useEbooksAdmin();
	const createEbook = useCreateEbook();
	const updateEbook = useUpdateEbook();
	const deleteEbook = useDeleteEbook();
	const toggleActive = useToggleEbookActive();
	const signedUrl = useGenerateEbookSignedUrl();

	const handleCreate = (payload: {
		title: string;
		description?: string | null;
		price: number;
		author?: string | null;
		pages?: number | null;
		publishYear?: number | null;
		filePdf?: File | null;
		samplePdf?: File | null;
		cover?: File | null;
	}) => {
		if (!payload.filePdf) {
			toast.error("File PDF wajib diunggah");
			return;
		}
		createEbook.mutate(payload, {
			onSuccess: () => setOpenCreate(false),
		});
	};

	const handleUpdate = (payload: {
		title: string;
		description?: string | null;
		price: number;
		author?: string | null;
		pages?: number | null;
		publishYear?: number | null;
		filePdf?: File | null;
		samplePdf?: File | null;
		cover?: File | null;
	}) => {
		if (!editingEbook) return;
		updateEbook.mutate(
			{
				id: editingEbook.id,
				...payload,
			},
			{
				onSuccess: () => setEditingEbook(null),
			},
		);
	};

	const handleDelete = (item: EbookAdminItem) => {
		const confirmed = window.confirm(
			`Hapus ebook "${item.title}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteEbook.mutate(item.id);
	};

	const handleToggleActive = (item: EbookAdminItem) => {
		toggleActive.mutate(item.id);
	};

	const handleOpenFile = (item: EbookAdminItem) => {
		if (!item.filePath) {
			toast.error("File PDF tidak ditemukan");
			return;
		}
		signedUrl.mutate(item.id, {
			onSuccess: (url) => {
				window.open(url, "_blank", "noopener,noreferrer");
			},
		});
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Manajemen Ebook</h1>
				<p className="text-sm text-gray-500">
					Kelola katalog ebook, status, dan file.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button type="button" onClick={() => setOpenCreate(true)}>
					Tambah Ebook
				</Button>
				<Button variant="outline" asChild>
					<Link to={"/ebook/purchases" as never}>Riwayat Pembelian</Link>
				</Button>
			</div>

			<EbookTable
				data={ebooks ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onEdit={(item) => setEditingEbook(item)}
				onDelete={handleDelete}
				onToggleActive={handleToggleActive}
				onOpenFile={handleOpenFile}
			/>

			<EbookFormDialog
				mode="create"
				open={openCreate}
				onOpenChange={setOpenCreate}
				onSubmit={handleCreate}
				isSubmitting={createEbook.isPending}
			/>

			<EbookFormDialog
				mode="edit"
				open={Boolean(editingEbook)}
				onOpenChange={(value) => {
					if (!value) setEditingEbook(null);
				}}
				initialData={editingEbook ?? undefined}
				onSubmit={handleUpdate}
				isSubmitting={updateEbook.isPending}
			/>
		</div>
	);
}
