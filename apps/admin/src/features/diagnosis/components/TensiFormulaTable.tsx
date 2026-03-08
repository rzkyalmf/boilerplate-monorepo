import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { RenderHtml, stripHtml } from "@ithbi/ui/render-html";
import type { TensiFormulaItem } from "@/features/diagnosis/api/queries";

type TensiFormulaTableProps = {
	data: TensiFormulaItem[];
	isLoading?: boolean;
	isError?: boolean;
	errorMessage?: string;
	onEdit: (item: TensiFormulaItem) => void;
	onDelete: (item: TensiFormulaItem) => void;
};

const formatRange = (min?: number | null, max?: number | null) =>
	`${min ?? 0} - ${max ?? 0}`;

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
				Lihat Deskripsi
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

export function TensiFormulaTable({
	data,
	isLoading,
	isError,
	errorMessage,
	onEdit,
	onDelete,
}: TensiFormulaTableProps) {
	if (isLoading) {
		return (
			<div className="rounded-lg border border-gray-100 bg-white p-6 text-sm text-gray-500">
				Memuat formula tensi...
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
				Tidak ada formula tensi tersedia.
			</div>
		);
	}

	return (
		<div className="grid gap-4 lg:grid-cols-2">
			{data.map((item) => {
				const description = stripHtml(item.description ?? "");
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
								{item.name}
							</p>
							<p className="text-sm text-gray-500">
								{item.ageCategory === "ADULT" ? "Dewasa" : "Anak"}
							</p>
						</div>

						<div className="text-sm text-gray-600">{preview}</div>

						<div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
							<div>
								Sistolik: {formatRange(item.sistolikMin, item.sistolikMax)}
							</div>
							<div>
								Diastolik: {formatRange(item.diastolikMin, item.diastolikMax)}
							</div>
							<div>
								Detak: {formatRange(item.heartRateMin, item.heartRateMax)}
							</div>
							<div>
								SpO2:{" "}
								{formatRange(
									item.oxygenSaturationMin,
									item.oxygenSaturationMax,
								)}
							</div>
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
