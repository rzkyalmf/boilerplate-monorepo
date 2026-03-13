import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Input } from "@ithbi/ui/input";
import { Label } from "@ithbi/ui/label";
import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";

interface AttachmentsEditCardProps {
	tonguePhotoPath?: string | null;
	attachmentPaths?: string[] | null;
	onTonguePhotoChange: (file: File | null) => void;
	onAttachmentsChange: (files: File[]) => void;
	renderDeleteAttachmentButton: (args: {
		path: string;
		ariaLabel?: string;
	}) => ReactNode;
}

export const AttachmentsEditCard = ({
	tonguePhotoPath,
	attachmentPaths,
	onTonguePhotoChange,
	onAttachmentsChange,
	renderDeleteAttachmentButton,
}: AttachmentsEditCardProps) => {
	return (
		<Card className="border mt-6">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<FileText className="w-4 h-4 text-blue-600" />
					Dokumen Pendukung
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4 pt-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="space-y-2">
						<Label htmlFor="tonguePhoto">Foto Lidah</Label>
						<Input
							id="tonguePhoto"
							type="file"
							accept="image/*"
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								onTonguePhotoChange(e.target.files?.[0] || null)
							}
						/>
						{tonguePhotoPath && (
							<div className="mt-2 space-y-1">
								<p className="text-xs font-medium text-muted-foreground">
									Foto saat ini:
								</p>
								<div className="flex items-center justify-between gap-2 text-sm rounded-md border p-2">
									<Link
										to={tonguePhotoPath}
										target="_blank"
										className="underline truncate"
										title={tonguePhotoPath.split("/").pop() ?? "Foto Lidah"}
									>
										{tonguePhotoPath.split("/").pop() ?? "Foto Lidah"}
									</Link>
									{renderDeleteAttachmentButton({
										path: tonguePhotoPath,
										ariaLabel: "Hapus Foto Lidah",
									})}
								</div>
							</div>
						)}
					</div>
					<div className="space-y-2">
						<Label htmlFor="attachments">Lampiran</Label>
						<Input
							id="attachments"
							type="file"
							multiple
							accept="image/*,application/pdf"
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								onAttachmentsChange(Array.from(e.target.files || []))
							}
						/>
						{attachmentPaths && attachmentPaths.length > 0 && (
							<div className="mt-2 space-y-2">
								<p className="text-xs font-medium text-muted-foreground">
									Lampiran saat ini:
								</p>
								<div className="space-y-2">
									{attachmentPaths.map((path) => (
										<div
											key={path}
											className="flex items-center justify-between gap-2 text-sm rounded-md border p-2"
										>
											<Link
												to={path}
												target="_blank"
												className="underline truncate"
												title={path.split("/").pop() ?? "Lampiran"}
											>
												{path.split("/").pop() ?? "Lampiran"}
											</Link>
											{renderDeleteAttachmentButton({
												path,
												ariaLabel: "Hapus Lampiran",
											})}
										</div>
									))}
								</div>
							</div>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	);
};
