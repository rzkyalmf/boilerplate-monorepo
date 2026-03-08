import { Button } from "@ithbi/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
	useCreatePremiumClass,
	useDeletePremiumClass,
	useUpdatePremiumClass,
} from "@/features/courses/api/mutations";
import {
	type PremiumClassListItem,
	usePremiumClasses,
} from "@/features/courses/api/queries";
import { CourseFormDialog } from "@/features/courses/components/CourseFormDialog";
import { CourseTable } from "@/features/courses/components/CourseTable";

export const Route = createFileRoute("/(dashboard)/_layout/courses/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [searchQuery, setSearchQuery] = useState("");
	const [typeFilter, setTypeFilter] = useState<
		"ALL" | "INTENSIF" | "PRAKTIKUM" | "TAMBAHAN"
	>("ALL");
	const [openCreate, setOpenCreate] = useState(false);
	const [editingClass, setEditingClass] = useState<PremiumClassListItem | null>(
		null,
	);

	const { data, isLoading, isError, error } = usePremiumClasses();
	const createClass = useCreatePremiumClass();
	const updateClass = useUpdatePremiumClass();
	const deleteClass = useDeletePremiumClass();

	const classes = data ?? [];
	const filteredClasses = useMemo(() => {
		const filteredByType =
			typeFilter === "ALL"
				? classes
				: classes.filter((item) => {
						const typeClass = item.typeClass?.toLowerCase() ?? "";
						if (typeFilter === "INTENSIF") return typeClass === "intensif";
						if (typeFilter === "PRAKTIKUM") return typeClass === "praktikum";
						return typeClass === "tambahan";
					});

		if (!searchQuery) return filteredByType;
		const query = searchQuery.toLowerCase();
		return filteredByType.filter((item) => {
			const title = item.title?.toLowerCase() ?? "";
			const typeClass = item.typeClass?.toLowerCase() ?? "";
			const level = item.level?.toLowerCase() ?? "";
			return (
				title.includes(query) ||
				typeClass.includes(query) ||
				level.includes(query)
			);
		});
	}, [classes, searchQuery, typeFilter]);

	const handleCreate = (payload: {
		title: string;
		level?: "Basic" | "Medium" | "Advance";
		price: number;
		isInstallmentAvailable: boolean;
		installmentPerMonth: number;
		installmentMonths: number;
	}) => {
		if (!payload.level) {
			toast.error("Level kelas wajib diisi");
			return;
		}
		const level = payload.level as "Basic" | "Medium" | "Advance";
		createClass.mutate(
			{
				title: payload.title,
				level,
				price: payload.price,
				isInstallmentAvailable: payload.isInstallmentAvailable,
				installmentPerMonth: payload.installmentPerMonth,
				installmentMonths: payload.installmentMonths,
			},
			{
				onSuccess: () => setOpenCreate(false),
			},
		);
	};

	const handleUpdate = (payload: {
		title: string;
		level?: "Basic" | "Medium" | "Advance";
		typeClass?: "INTENSIF" | "PRAKTIKUM" | "TAMBAHAN";
		price: number;
		isInstallmentAvailable: boolean;
		installmentPerMonth: number;
		installmentMonths: number;
	}) => {
		if (!editingClass) return;
		updateClass.mutate(
			{
				id: editingClass.id,
				title: payload.title,
				level: payload.level,
				typeClass: payload.typeClass ?? "INTENSIF",
				price: payload.price,
				isInstallmentAvailable: payload.isInstallmentAvailable,
				installmentPerMonth: payload.installmentPerMonth,
				installmentMonths: payload.installmentMonths,
			},
			{
				onSuccess: () => setEditingClass(null),
			},
		);
	};

	const handleDelete = (item: PremiumClassListItem) => {
		if (item.totalBatch && item.totalBatch > 0) {
			toast.error("Kelas memiliki batch aktif");
			return;
		}
		const confirmed = window.confirm(
			`Hapus kelas "${item.title}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteClass.mutate(item.id);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Manajemen Kelas</h1>
				<p className="text-sm text-gray-500">
					Atur kelas, materi, dan jadwal pembelajaran.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-sm text-gray-500">
					Total kelas: {filteredClasses.length}
				</p>
				<Button type="button" onClick={() => setOpenCreate(true)}>
					Tambah Kelas
				</Button>
			</div>

			<CourseTable
				data={filteredClasses}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onSearch={setSearchQuery}
				filters={
					<div className="flex gap-2">
						<Button
							variant={typeFilter === "ALL" ? "default" : "outline"}
							size="sm"
							onClick={() => setTypeFilter("ALL")}
							className="rounded-full"
						>
							Semua
						</Button>
						<Button
							variant={typeFilter === "INTENSIF" ? "default" : "outline"}
							size="sm"
							onClick={() => setTypeFilter("INTENSIF")}
							className="rounded-full"
						>
							Intensif
						</Button>
						<Button
							variant={typeFilter === "PRAKTIKUM" ? "default" : "outline"}
							size="sm"
							onClick={() => setTypeFilter("PRAKTIKUM")}
							className="rounded-full"
						>
							Praktikum
						</Button>
						<Button
							variant={typeFilter === "TAMBAHAN" ? "default" : "outline"}
							size="sm"
							onClick={() => setTypeFilter("TAMBAHAN")}
							className="rounded-full"
						>
							Tambahan
						</Button>
					</div>
				}
				onEdit={(item) => setEditingClass(item)}
				onDelete={handleDelete}
			/>

			<CourseFormDialog
				open={openCreate}
				onOpenChange={setOpenCreate}
				title="Tambah Kelas"
				submitLabel="Simpan"
				onSubmit={handleCreate}
				isSubmitting={createClass.isPending}
			/>

			<CourseFormDialog
				open={Boolean(editingClass)}
				onOpenChange={(value) => {
					if (!value) setEditingClass(null);
				}}
				title="Edit Kelas"
				submitLabel="Perbarui"
				initialData={editingClass}
				onSubmit={handleUpdate}
				isSubmitting={updateClass.isPending}
				showTypeClass
			/>
		</div>
	);
}
