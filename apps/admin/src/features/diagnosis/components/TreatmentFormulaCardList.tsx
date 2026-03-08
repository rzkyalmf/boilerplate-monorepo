import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { RenderHtml, stripHtml } from "@ithbi/ui/render-html";
import type { TreatmentFormulaItem } from "@/features/diagnosis/api/queries";

type TreatmentFormulaCardListProps = {
	data: TreatmentFormulaItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onEdit: (item: TreatmentFormulaItem) => void;
	onDelete: (item: TreatmentFormulaItem) => void;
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

export function TreatmentFormulaCardList({
	data,
	isLoading,
	isError,
	errorMessage,
	onEdit,
	onDelete,
}: TreatmentFormulaCardListProps) {
	if (isLoading) {
		return (
			<div className="rounded-lg border border-gray-100 bg-white p-6 text-sm text-gray-500">
				Memuat treatment formula...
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
				Tidak ada treatment formula terdaftar.
			</div>
		);
	}

	return (
		<div className="grid gap-4 lg:grid-cols-2">
			{data.map((item) => {
				const descriptionText = stripHtml(item.description ?? "");
				const preview =
					descriptionText.length > 160
						? `${descriptionText.slice(0, 160)}...`
						: descriptionText || "-";

				return (
					<div
						key={item.id}
						className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-4"
					>
						<div className="space-y-1">
							<p className="text-base font-semibold text-gray-900">
								{item.name}
							</p>
							<p className="text-sm text-gray-500">Treatment Formula</p>
						</div>

						<div className="text-sm text-gray-600">{preview}</div>

						<div className="flex flex-wrap gap-2">
							{item.diseases?.length ? (
								item.diseases.map((d: { id: string; name: string }) => (
									<Badge key={d.id} variant="outline">
										{d.name}
									</Badge>
								))
							) : (
								<span className="text-sm text-muted-foreground">
									Tidak ada relasi penyakit.
								</span>
							)}
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<DescriptionDialog
								title={item.name}
								description={item.description}
							/>
							<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
								Edit
							</Button>
							<Button
								size="sm"
								variant="outline"
								onClick={() => onDelete(item)}
							>
								Hapus
							</Button>
						</div>
					</div>
				);
			})}
		</div>
	);
}
