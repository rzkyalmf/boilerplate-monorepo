import { Button } from "@ithbi/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useUpdateMizajCategory } from "@/features/diagnosis/api/mutations";
import {
	type MizajCategoryItem,
	useMizajCategories,
} from "@/features/diagnosis/api/queries";
import { MizajCategoryCardList } from "@/features/diagnosis/components/MizajCategoryCardList";
import { MizajCategoryFormDialog } from "@/features/diagnosis/components/MizajCategoryFormDialog";

export const Route = createFileRoute(
	"/(dashboard)/_layout/diagnosis/mizaj-category/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const [editingItem, setEditingItem] = useState<MizajCategoryItem | null>(
		null,
	);

	const { data, isLoading, isError, error } = useMizajCategories();
	const updateCategory = useUpdateMizajCategory();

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
				<h1 className="text-xl font-semibold text-gray-800">Kategori Mizaj</h1>
				<p className="text-sm text-gray-500">
					Kelola kategori mizaj dan detailnya.
				</p>
			</header>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button variant="outline" asChild>
					<Link to={"/diagnosis" as never}>Kembali</Link>
				</Button>
			</div>

			<MizajCategoryCardList
				data={data ?? []}
				isLoading={isLoading}
				isError={isError}
				errorMessage={
					error instanceof Error ? error.message : "Gagal memuat data"
				}
				onEdit={(item) => setEditingItem(item)}
			/>

			<MizajCategoryFormDialog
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
