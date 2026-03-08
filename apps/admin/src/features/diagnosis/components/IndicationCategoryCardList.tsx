import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { RenderHtml, stripHtml } from "@ithbi/ui/render-html";
import type { IndicationCategoryItem } from "@/features/diagnosis/api/queries";

type IndicationCategoryCardListProps = {
	data: IndicationCategoryItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onEdit: (item: IndicationCategoryItem) => void;
};

const DescriptionDialog = ({
	title,
	description,
}: {
	title: string;
	description: string | null;
}) => (
	<Dialog>
		<DialogTrigger asChild>
			<Button size="sm" variant="outline">
				Lihat Detail
			</Button>
		</DialogTrigger>
		<DialogContent className="sm:max-w-[520px] max-h-[80vh] overflow-y-auto">
			<DialogHeader>
				<DialogTitle className="text-center text-xl">{title}</DialogTitle>
			</DialogHeader>
			<div className="bg-muted/30 p-4 rounded-lg border border-border/50">
				<RenderHtml content={description} />
			</div>
		</DialogContent>
	</Dialog>
);

export function IndicationCategoryCardList({
	data,
	isLoading,
	isError,
	errorMessage,
	onEdit,
}: IndicationCategoryCardListProps) {
	if (isLoading) {
		return (
			<div className="rounded-lg border border-gray-100 bg-white p-6 text-sm text-gray-500">
				Memuat indikasi...
			</div>
		);
	}

	if (isError) {
		return (
			<div className="rounded-lg border border-rose-100 bg-rose-50 p-6 text-sm text-rose-600">
				{errorMessage ?? "Gagal memuat data"}
			</div>
		);
	}

	if (!data.length) {
		return (
			<div className="rounded-lg border border-gray-100 bg-white p-6 text-sm text-gray-500">
				Tidak ada data indikasi.
			</div>
		);
	}

	return (
		<div className="grid gap-4 lg:grid-cols-2">
			{data.map((item) => {
				const description = stripHtml(item.details ?? "");
				const preview =
					description.length > 160
						? `${description.slice(0, 160)}...`
						: description || "-";

				return (
					<div
						key={item.id}
						className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-4"
					>
						<div className="space-y-1">
							<p className="text-base font-semibold text-gray-900">
								{item.type}
							</p>
							<p className="text-sm text-gray-500">Kategori Indikasi</p>
						</div>

						<div className="text-sm text-gray-600">{preview}</div>

						<div className="flex flex-wrap items-center gap-2">
							<DescriptionDialog title={item.type} description={item.details} />
							<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
								Edit
							</Button>
						</div>
					</div>
				);
			})}
		</div>
	);
}
