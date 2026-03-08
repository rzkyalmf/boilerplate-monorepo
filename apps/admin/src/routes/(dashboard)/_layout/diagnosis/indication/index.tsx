import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useUpdateIndicationCategory } from "@/features/diagnosis/api/mutations";
import {
	type IndicationCategoryItem,
	useIndicationCategories,
} from "@/features/diagnosis/api/queries";
import { IndicationCategoryCardList } from "@/features/diagnosis/components/IndicationCategoryCardList";
import { IndicationCategoryFormDialog } from "@/features/diagnosis/components/IndicationCategoryFormDialog";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/indication/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const [editingItem, setEditingItem] = useState<IndicationCategoryItem | null>(
		null,
	);

	const { data, isLoading, isError, error } = useIndicationCategories();
	const updateCategory = useUpdateIndicationCategory();

	const handleUpdate = (payload: { type: string; details: string }) => {
		if (!editingItem) return;
		updateCategory.mutate(
			{
				id: editingItem.id,
				...payload,
			},
			{
				onSuccess: () => setEditingItem(null),
			},
		);
	};

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">
					Kategori Indikasi
				</h1>
				<p className="text-sm text-gray-500">
					Kelola kategori indikasi klinis dan detailnya.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button variant="outline" asChild>
					<Link to={"/diagnosis" as never}>Kembali</Link>
				</Button>
			</div>

			<IndicationCategoryCardList
				data={data ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onEdit={(item) => setEditingItem(item)}
			/>

			<IndicationCategoryFormDialog
				open={Boolean(editingItem)}
				onOpenChange={(value) => {
					if (!value) setEditingItem(null);
				}}
				initialData={editingItem}
				onSubmit={handleUpdate}
				isSubmitting={updateCategory.isPending}
			/>
		</div>
	);
}
