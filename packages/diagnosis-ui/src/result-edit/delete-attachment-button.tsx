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
import { Button } from "@ithbi/ui/button";
import { X } from "lucide-react";
import { useState } from "react";

interface DeleteAttachmentButtonProps {
	path: string;
	className?: string;
	ariaLabel?: string;
	isPending?: boolean;
	onDelete: (path: string) => Promise<void> | void;
}

export function DeleteAttachmentButton({
	path,
	className,
	ariaLabel,
	isPending,
	onDelete,
}: DeleteAttachmentButtonProps) {
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	const handleDelete = async () => {
		await onDelete(path);
		setIsDialogOpen(false);
	};

	return (
		<AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<AlertDialogTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					aria-label={ariaLabel ?? "Hapus File"}
					className={`h-6 w-6 text-muted-foreground hover:text-red-600 ${className}`}
				>
					<X className="w-4 h-4" />
				</Button>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Apakah Anda Yakin?</AlertDialogTitle>
					<AlertDialogDescription>
						Apakah kamu yakin akan menghapus file ini? Karna data akan hilang
						secara permanen.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Batal</AlertDialogCancel>
					<AlertDialogAction onClick={handleDelete} disabled={isPending}>
						{isPending ? "Menghapus..." : "Lanjutkan"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
