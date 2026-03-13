import { formatDate } from "@ithbi/shared-utils";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@ithbi/ui/accordion";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@ithbi/ui/alert-dialog";
import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Edit2, Loader2, MessageSquare, Pill, Trash2 } from "lucide-react";
import type { MouseEvent } from "react";
import { useState } from "react";
import { MentorNoteEditDialog } from "./mentor-note-edit-dialog";
import type { MentorNoteRecord, MentorNoteUpdateInput } from "./types";

interface MentorNoteListProps {
	notes?: MentorNoteRecord[];
	isLoading?: boolean;
	isDeleting?: boolean;
	isUpdating?: boolean;
	onDelete: (noteId: string) => void;
	onUpdate: (input: MentorNoteUpdateInput) => Promise<void> | void;
	getAssetUrl?: (path: string) => string;
}

export function MentorNoteList({
	notes,
	isLoading,
	isDeleting,
	isUpdating,
	onDelete,
	onUpdate,
	getAssetUrl,
}: MentorNoteListProps) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [selectedNote, setSelectedNote] = useState<MentorNoteRecord | null>(
		null,
	);

	const handleEditOpenChange = (open: boolean) => {
		setIsEditOpen(open);
		if (!open) setSelectedNote(null);
	};

	const resolveAssetHref = (p?: string | null) => {
		if (!p) return "";
		if (getAssetUrl) return getAssetUrl(p);
		if (p.startsWith("http")) return p;
		return p;
	};

	if (isLoading) {
		return (
			<div className="flex justify-center p-8">
				<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (!notes || notes.length === 0) {
		return (
			<div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
				Belum ada catatan.
			</div>
		);
	}

	return (
		<>
			<Accordion type="single" collapsible className="w-full space-y-2">
				{notes.map((n, index) => (
					<AccordionItem
						key={n.id}
						value={n.id}
						className="border rounded-lg bg-card px-4"
					>
						<div className="flex items-center justify-between w-full">
							<AccordionTrigger className="hover:no-underline py-3 flex-1">
								<div className="flex items-center justify-center pr-2 gap-3 text-center">
									<Badge
										variant="outline"
										className="bg-primary/5 text-primary border-primary/20 whitespace-nowrap"
									>
										Progres {n.progressNumber ?? index + 1}
									</Badge>
									{n.durationText && (
										<div className="text-sm text-muted-foreground">
											<span>{n.durationText}</span>
										</div>
									)}
								</div>
							</AccordionTrigger>

							<div className="flex items-center gap-1 pl-2 border-l ml-2">
								<Button
									variant="ghost"
									size="icon"
									className="h-7 w-7 text-muted-foreground hover:text-primary hover:bg-primary/10"
									onClick={(e: MouseEvent<HTMLButtonElement>) => {
										e.stopPropagation();
										setSelectedNote(n);
										setIsEditOpen(true);
									}}
								>
									<Edit2 className="h-4 w-4" />
								</Button>

								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
											disabled={isDeleting}
											onClick={(e: MouseEvent<HTMLButtonElement>) =>
												e.stopPropagation()
											}
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent
										onClick={(e: MouseEvent<HTMLDivElement>) =>
											e.stopPropagation()
										}
									>
										<AlertDialogHeader>
											<AlertDialogTitle>Hapus Catatan?</AlertDialogTitle>
											<AlertDialogDescription>
												Tindakan ini tidak dapat dibatalkan. Catatan ini akan
												dihapus permanen.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Batal</AlertDialogCancel>
											<AlertDialogAction
												onClick={() => onDelete(n.id)}
												className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
											>
												Hapus
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</div>
						</div>

						<AccordionContent className="pt-2 pb-4 space-y-4 border-t mt-1">
							<div className=" text-center text-xs text-muted-foreground my-4">
								<span>
									{formatDate(new Date(n.createdAt), {
										day: "numeric",
										month: "long",
										year: "numeric",
									})}
								</span>
							</div>

							<div className="flex flex-col gap-4">
								{n.medicines && (
									<div className="space-y-1.5 bg-muted/30 p-3 rounded-md">
										<h4 className="text-xs font-semibold flex items-center gap-1.5 text-muted-foreground uppercase tracking-wider">
											<Pill className="w-3.5 h-3.5" />
											Obat / Resep
										</h4>
										<p className="text-sm whitespace-pre-wrap leading-relaxed">
											{n.medicines}
										</p>
									</div>
								)}
								{n.therapies && (
									<div className="space-y-1.5 bg-muted/30 p-3 rounded-md">
										<h4 className="text-xs font-semibold flex items-center gap-1.5 text-muted-foreground uppercase tracking-wider">
											<Loader2 className="w-3.5 h-3.5" />
											Terapi
										</h4>
										<p className="text-sm whitespace-pre-wrap leading-relaxed">
											{n.therapies}
										</p>
									</div>
								)}

								{n.patientResponse && (
									<div className="space-y-1.5 bg-muted/30 p-3 rounded-md">
										<h4 className="text-xs font-semibold flex items-center gap-1.5 text-muted-foreground uppercase tracking-wider">
											<MessageSquare className="w-3.5 h-3.5" />
											Respon Pasien
										</h4>
										<p className="text-sm whitespace-pre-wrap leading-relaxed">
											{n.patientResponse}
										</p>
									</div>
								)}
							</div>

							{(n.waScreenshotPath || n.audioPath) && (
								<div className="flex flex-wrap gap-4 pt-2 border-t border-dashed">
									{n.waScreenshotPath && (
										<div className="flex-1 min-w-50">
											<p className="text-xs font-medium text-muted-foreground mb-2">
												Screenshot WhatsApp
											</p>
											{(() => {
												const p = n.waScreenshotPath ?? "";
												const href = resolveAssetHref(p);
												const fileName =
													p.split("/").pop() ?? "Screenshot WhatsApp";

												return (
													<a
														href={href}
														target="_blank"
														rel="noopener noreferrer"
														className="inline-flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-md text-sm hover:bg-green-100 transition-colors border border-green-100 w-full truncate"
														title={fileName}
													>
														<span className="truncate flex-1">{fileName}</span>
													</a>
												);
											})()}
										</div>
									)}
									{n.audioPath && (
										<div className="flex-1 min-w-62.5">
											<p className="text-xs font-medium text-muted-foreground mb-2">
												Audio Respon
											</p>
											<audio
												controls
												src={resolveAssetHref(n.audioPath)}
												className="w-full h-9"
											>
												<track kind="captions" />
											</audio>
										</div>
									)}
								</div>
							)}
						</AccordionContent>
					</AccordionItem>
				))}
			</Accordion>
			<MentorNoteEditDialog
				open={isEditOpen}
				onOpenChange={handleEditOpenChange}
				note={selectedNote}
				isPending={isUpdating}
				onUpdate={onUpdate}
			/>
		</>
	);
}
