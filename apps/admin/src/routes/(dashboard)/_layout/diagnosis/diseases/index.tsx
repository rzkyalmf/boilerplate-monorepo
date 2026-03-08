import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ithbi/ui/tabs";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
	useCreateDisease,
	useCreateTreatmentFormula,
	useDeleteDisease,
	useDeleteTreatmentFormula,
	useUpdateDisease,
	useUpdateTreatmentFormula,
} from "@/features/diagnosis/api/mutations";
import {
	type DiseaseItem,
	type TreatmentFormulaItem,
	useDiseases,
	useTreatmentFormulas,
} from "@/features/diagnosis/api/queries";
import { DiseaseFormDialog } from "@/features/diagnosis/components/DiseaseFormDialog";
import { DiseaseTable } from "@/features/diagnosis/components/DiseaseTable";
import { TreatmentFormulaCardList } from "@/features/diagnosis/components/TreatmentFormulaCardList";
import { TreatmentFormulaFormDialog } from "@/features/diagnosis/components/TreatmentFormulaFormDialog";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/diseases/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const [openCreateDisease, setOpenCreateDisease] = useState(false);
	const [openCreateFormula, setOpenCreateFormula] = useState(false);
	const [editingDisease, setEditingDisease] = useState<DiseaseItem | null>(
		null,
	);
	const [editingFormula, setEditingFormula] =
		useState<TreatmentFormulaItem | null>(null);
	const [selectedDisease, setSelectedDisease] = useState<DiseaseItem | null>(
		null,
	);
	const [diseasePage, setDiseasePage] = useState(1);
	const [activeTab, setActiveTab] = useState("diseases");
	const [diseaseSearch, setDiseaseSearch] = useState("");

	const diseasePageSize = 10;

	const diseasesQuery = useDiseases();
	const formulasQuery = useTreatmentFormulas();

	const createDisease = useCreateDisease();
	const updateDisease = useUpdateDisease();
	const deleteDisease = useDeleteDisease();
	const createFormula = useCreateTreatmentFormula();
	const updateFormula = useUpdateTreatmentFormula();
	const deleteFormula = useDeleteTreatmentFormula();

	const filteredDiseases = useMemo(() => {
		const list = diseasesQuery.data ?? [];
		const query = diseaseSearch.trim().toLowerCase();
		if (!query) return list;
		return list.filter((item) => item.name.toLowerCase().includes(query));
	}, [diseasesQuery.data, diseaseSearch]);

	const totalDiseasePages = useMemo(() => {
		const total = filteredDiseases.length;
		return Math.max(1, Math.ceil(total / diseasePageSize));
	}, [filteredDiseases.length]);

	useEffect(() => {
		setDiseasePage((prev: number) =>
			prev > totalDiseasePages ? totalDiseasePages : prev,
		);
	}, [totalDiseasePages]);

	const pagedDiseases = filteredDiseases.slice(
		(diseasePage - 1) * diseasePageSize,
		diseasePage * diseasePageSize,
	);

	const filteredFormulas = useMemo(() => {
		if (!selectedDisease) return formulasQuery.data ?? [];
		return (formulasQuery.data ?? []).filter((formula) =>
			formula.diseases?.some((d) => d.id === selectedDisease.id),
		);
	}, [formulasQuery.data, selectedDisease]);

	const handleCreateDisease = (payload: { name: string }) => {
		createDisease.mutate(payload, {
			onSuccess: () => setOpenCreateDisease(false),
		});
	};

	const handleUpdateDisease = (payload: { name: string }) => {
		if (!editingDisease) return;
		updateDisease.mutate(
			{ id: editingDisease.id, name: payload.name },
			{
				onSuccess: () => setEditingDisease(null),
			},
		);
	};

	const handleDeleteDisease = (item: DiseaseItem) => {
		const confirmed = window.confirm(
			`Hapus penyakit "${item.name}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteDisease.mutate(item.id, {
			onSuccess: () => {
				if (selectedDisease?.id === item.id) {
					setSelectedDisease(null);
				}
			},
		});
	};

	const handleCreateFormula = (payload: {
		name: string;
		description: string | null;
		diseaseIds: string[];
	}) => {
		createFormula.mutate(payload, {
			onSuccess: () => setOpenCreateFormula(false),
		});
	};

	const handleUpdateFormula = (payload: {
		name: string;
		description: string | null;
		diseaseIds: string[];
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

	const handleDeleteFormula = (item: TreatmentFormulaItem) => {
		const confirmed = window.confirm(
			`Hapus formula "${item.name}"? Tindakan ini tidak bisa dibatalkan.`,
		);
		if (!confirmed) return;
		deleteFormula.mutate(item.id);
	};

	return (
		<div className="space-y-10">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">
					Penyakit & Treatment Formula
				</h1>
				<p className="text-sm text-gray-500">
					Kelola daftar penyakit dan treatment formula.
				</p>
			</header>

			<section className="space-y-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-2">
						<Button type="button" onClick={() => setOpenCreateDisease(true)}>
							Tambah Penyakit
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => setOpenCreateFormula(true)}
						>
							Tambah Treatment Formula
						</Button>
					</div>
					<Button variant="outline" asChild>
						<Link to={"/diagnosis" as never}>Kembali</Link>
					</Button>
				</div>

				<Tabs value={activeTab} onValueChange={setActiveTab}>
					<TabsList className="w-full justify-start">
						<TabsTrigger value="diseases">Daftar Penyakit</TabsTrigger>
						<TabsTrigger value="formulas">Treatment Formula</TabsTrigger>
					</TabsList>

					<TabsContent value="diseases" className="space-y-6">
						<DiseaseTable
							data={pagedDiseases}
							isLoading={diseasesQuery.isLoading}
							isError={diseasesQuery.isError}
							errorMessage={
								diseasesQuery.error instanceof Error
									? diseasesQuery.error.message
									: "Gagal memuat data"
							}
							page={diseasePage}
							pageSize={diseasePageSize}
							totalPages={totalDiseasePages}
							onPageChange={setDiseasePage}
							onSearch={(query) => {
								if (query === diseaseSearch) return;
								setDiseaseSearch(query);
								setDiseasePage(1);
							}}
							searchPlaceholder="Cari penyakit..."
							onEdit={(item) => setEditingDisease(item)}
							onDelete={handleDeleteDisease}
							onFilterFormula={(item) => {
								setSelectedDisease(item);
								setActiveTab("formulas");
							}}
						/>
					</TabsContent>

					<TabsContent value="formulas" className="space-y-6">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div className="space-y-1">
								<h2 className="text-lg font-semibold text-gray-800">
									{selectedDisease
										? `Formula untuk ${selectedDisease.name}`
										: "Semua Treatment Formula"}
								</h2>
								<p className="text-sm text-gray-500">
									{selectedDisease
										? "Menampilkan formula yang terkait penyakit."
										: "Menampilkan seluruh formula yang tersedia."}
								</p>
							</div>
							{selectedDisease ? (
								<div className="flex flex-wrap items-center gap-2">
									<Badge variant="outline">
										Filter: {selectedDisease.name}
									</Badge>
									<Button
										variant="outline"
										size="sm"
										onClick={() => setSelectedDisease(null)}
									>
										Hapus Filter
									</Button>
								</div>
							) : null}
						</div>

						<TreatmentFormulaCardList
							data={filteredFormulas}
							isLoading={formulasQuery.isLoading}
							isError={formulasQuery.isError}
							errorMessage={
								formulasQuery.error instanceof Error
									? formulasQuery.error.message
									: "Gagal memuat data"
							}
							onEdit={(item) => setEditingFormula(item)}
							onDelete={handleDeleteFormula}
						/>
					</TabsContent>
				</Tabs>
			</section>

			<DiseaseFormDialog
				open={openCreateDisease}
				onOpenChange={setOpenCreateDisease}
				onSubmit={handleCreateDisease}
				isSubmitting={createDisease.isPending}
				title="Tambah Penyakit"
				submitLabel="Simpan"
			/>

			<DiseaseFormDialog
				open={Boolean(editingDisease)}
				onOpenChange={(value) => {
					if (!value) setEditingDisease(null);
				}}
				initialData={editingDisease}
				onSubmit={handleUpdateDisease}
				isSubmitting={updateDisease.isPending}
				title="Edit Penyakit"
				submitLabel="Simpan"
			/>

			<TreatmentFormulaFormDialog
				open={openCreateFormula}
				onOpenChange={setOpenCreateFormula}
				onSubmit={handleCreateFormula}
				isSubmitting={createFormula.isPending}
				title="Tambah Treatment Formula"
				submitLabel="Simpan"
				diseases={diseasesQuery.data ?? []}
			/>

			<TreatmentFormulaFormDialog
				open={Boolean(editingFormula)}
				onOpenChange={(value) => {
					if (!value) setEditingFormula(null);
				}}
				initialData={editingFormula}
				onSubmit={handleUpdateFormula}
				isSubmitting={updateFormula.isPending}
				title="Edit Treatment Formula"
				submitLabel="Simpan"
				diseases={diseasesQuery.data ?? []}
			/>
		</div>
	);
}
