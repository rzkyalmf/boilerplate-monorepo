import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@ithbi/ui/dialog";
import { RenderHtml } from "@ithbi/ui/render-html";
import { cn } from "@ithbi/ui/utils";
import { Activity, CheckCircle2, FileText, Loader2, Pill } from "lucide-react";
import { useState } from "react";

export type FormulaSelectionItem = {
	id: string;
	name: string;
	description?: string | null;
	diseases?: { id: string; name: string }[] | null;
};

interface FormulaSelectionDialogProps {
	patientName: string;
	formulas?: FormulaSelectionItem[];
	isLoading?: boolean;
	isPending?: boolean;
	onAssign: (formulaId: string) => Promise<void> | void;
	triggerLabel?: string;
}

export const FormulaSelectionDialog = ({
	patientName,
	formulas,
	isLoading,
	isPending,
	onAssign,
	triggerLabel = "Pilih Resep",
}: FormulaSelectionDialogProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [selectedFormulaId, setSelectedFormulaId] = useState<string | null>(
		null,
	);

	const handleConfirm = async () => {
		if (!selectedFormulaId) return;
		await onAssign(selectedFormulaId);
		setIsOpen(false);
		setSelectedFormulaId(null);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button
					variant="outline"
					size="sm"
					className="ml-2 h-7 px-2.5 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-all duration-200"
				>
					<Pill className="w-3 h-3 mr-1.5" />
					{triggerLabel}
				</Button>
			</DialogTrigger>
			<DialogContent className="max-w-2xl max-h-[85vh] p-0 overflow-hidden flex flex-col gap-0 border-none shadow-2xl">
				<DialogHeader className="p-6 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-b">
					<DialogTitle className="text-xl font-bold text-foreground">
						Pilih Resep untuk{" "}
						<span className="text-primary">{patientName}</span>
					</DialogTitle>
				</DialogHeader>

				<div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
					{isLoading ? (
						<div className="flex flex-col items-center justify-center py-12 space-y-4">
							<Loader2 className="h-10 w-10 animate-spin text-primary" />
							<p className="text-sm text-muted-foreground animate-pulse">
								Memuat daftar resep...
							</p>
						</div>
					) : formulas?.length === 0 ? (
						<div className="text-center py-12 px-4 space-y-3">
							<div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto">
								<Pill className="h-6 w-6 text-muted-foreground" />
							</div>
							<p className="text-muted-foreground">
								Tidak ada resep yang tersedia untuk penyakit ini.
							</p>
						</div>
					) : (
						<div className="grid gap-5">
							{formulas?.map((formula) => (
								<button
									type="button"
									key={formula.id}
									className={cn(
										"w-full text-left border rounded-xl p-5 cursor-pointer transition-all duration-300 relative group",
										selectedFormulaId === formula.id
											? "border-slate-600  shadow-md"
											: "hover:border-border/80 hover:shadow-sm hover:-translate-y-0.5",
									)}
									onClick={() => setSelectedFormulaId(formula.id)}
								>
									<div className="flex justify-between items-start mb-4">
										<div className="space-y-1.5">
											<div className="flex items-center gap-2">
												<div className="p-1 bg-primary/10 rounded">
													<Pill className="w-3 h-3 text-primary" />
												</div>
												<span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
													Nama Formula
												</span>
											</div>
											<h4 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors pr-10">
												{formula.name}
											</h4>
										</div>

										{selectedFormulaId === formula.id ? (
											<div className="absolute top-5 right-5 bg-primary text-primary-foreground rounded-full p-1 shadow-lg ring-4 ring-primary/10">
												<CheckCircle2 className="h-5 w-5" />
											</div>
										) : (
											<div className="absolute top-5 right-5 w-6 h-6 rounded-full border-2 border-muted group-hover:border-primary/30 transition-colors" />
										)}
									</div>

									{formula.description && (
										<div className="mb-5 space-y-2">
											<div className="flex items-center gap-2">
												<FileText className="w-3 h-3 text-muted-foreground/60" />
												<span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
													Deskripsi Formula
												</span>
											</div>
											<div className="text-sm text-muted-foreground bg-muted/20 p-3.5 rounded-lg border border-border/40 group-hover:bg-muted/40 transition-colors leading-relaxed">
												<RenderHtml content={formula.description} />
											</div>
										</div>
									)}

									{formula.diseases && formula.diseases.length > 0 && (
										<div className="space-y-2.5">
											<div className="flex items-center gap-2">
												<Activity className="w-3 h-3 text-emerald-500/70" />
												<span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
													Cocok untuk Penyakit
												</span>
											</div>
											<div className="flex flex-wrap gap-2">
												{formula.diseases.map((d) => (
													<Badge
														key={d.id}
														variant="secondary"
														className="text-[11px] font-semibold bg-emerald-50/50 text-emerald-700 border-emerald-100/50 hover:bg-emerald-100 hover:text-emerald-800 transition-all px-2.5 py-0.5"
													>
														{d.name}
													</Badge>
												))}
											</div>
										</div>
									)}
								</button>
							))}
						</div>
					)}
				</div>

				<div className="p-6 bg-muted/30 border-t flex justify-end gap-3">
					<Button
						variant="ghost"
						onClick={() => setIsOpen(false)}
						disabled={isPending}
						className="px-6"
					>
						Batalkan
					</Button>
					<Button
						onClick={handleConfirm}
						disabled={!selectedFormulaId || isPending}
						className="px-8 shadow-lg shadow-primary/20"
					>
						{isPending ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Menyimpan...
							</>
						) : (
							"Konfirmasi Pilihan"
						)}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
