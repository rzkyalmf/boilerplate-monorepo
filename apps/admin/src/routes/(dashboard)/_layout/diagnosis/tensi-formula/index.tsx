import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
	useCreateTensiFormula,
	useDeleteTensiFormula,
	useUpdateTensiFormula,
} from "@/features/diagnosis/api/mutations";
import {
	type TensiFormulaItem,
	useTensiFormulas,
} from "@/features/diagnosis/api/queries";
import { TensiFormulaFormDialog } from "@/features/diagnosis/components/TensiFormulaFormDialog";
import { TensiFormulaTable } from "@/features/diagnosis/components/TensiFormulaTable";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/tensi-formula/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const [editingFormula, setEditingFormula] = useState<TensiFormulaItem | null>(
		null,
	);

	const { data, isLoading, isError, error } = useTensiFormulas();
	const createFormula = useCreateTensiFormula();
	const updateFormula = useUpdateTensiFormula();
	const deleteFormula = useDeleteTensiFormula();

	const handleUpdate = (payload: {
		name: string;
		description: string;
		ageCategory: "ADULT" | "CHILD";
		sistolikMin: number;
		sistolikMax: number;
		diastolikMin: number;
		diastolikMax: number;
		heartRateMin: number;
		heartRateMax: number;
		oxygenSaturationMin: number;
		oxygenSaturationMax: number;
	}) => {
		if (!editingFormula) return;
		updateFormula.mutate(
			{
				id: editingFormula.id,
				...payload,
			},
			{
				onSuccess: () => setEditingFormula(null),
			},
		);
	};

	const handleDelete = (item: TensiFormulaItem) => {
		const confirmed = window.confirm(
			`Hapus formula "${item.name}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteFormula.mutate(item.id);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">Formula Tensi</h1>
				<p className="text-sm text-gray-500">
					Kelola formula tensi untuk diagnosis.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					type="button"
					onClick={() => createFormula.mutate()}
					disabled={createFormula.isPending}
				>
					{createFormula.isPending ? "Membuat..." : "Tambah Formula"}
				</Button>
				<Button variant="outline" asChild>
					<Link to={"/diagnosis" as never}>Kembali</Link>
				</Button>
			</div>

			<TensiFormulaTable
				data={data ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onEdit={(item) => setEditingFormula(item)}
				onDelete={handleDelete}
			/>

			{isError ? (
				<div className="rounded-lg border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
					{error instanceof Error ? error.message : "Terjadi kesalahan"}
				</div>
			) : null}

			<TensiFormulaFormDialog
				open={Boolean(editingFormula)}
				onOpenChange={(value) => {
					if (!value) setEditingFormula(null);
				}}
				initialData={editingFormula}
				onSubmit={handleUpdate}
				isSubmitting={updateFormula.isPending}
			/>
		</div>
	);
}
