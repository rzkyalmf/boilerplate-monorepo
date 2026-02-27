import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AttachmentsCardProps {
	tonguePhotoPath?: string | null;
	attachmentPaths?: string[] | null;
}

export const AttachmentsCard = ({
	tonguePhotoPath,
	attachmentPaths,
}: AttachmentsCardProps) => {
	if (!tonguePhotoPath && (!attachmentPaths || attachmentPaths.length === 0)) {
		return null;
	}

	return (
		<Card className="border-none shadow-sm ring-1 ring-border">
			<CardHeader className="pb-3 border-b bg-muted/10">
				<CardTitle className="text-base font-semibold flex items-center gap-2">
					<FileText className="w-4 h-4 text-primary" />
					Lampiran
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4 space-y-3">
				{tonguePhotoPath && (
					<Button
						variant="outline"
						className="w-full justify-start h-auto py-3 px-4 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all group"
						asChild
					>
						<a
							href={
								tonguePhotoPath.startsWith("http")
									? tonguePhotoPath
									: `${import.meta.env.VITE_S3_URL}/${tonguePhotoPath}`
							}
							target="_blank"
							rel="noopener noreferrer"
						>
							<div className="p-1.5 bg-blue-100 rounded-md mr-3 group-hover:bg-blue-200 transition-colors">
								<FileText className="w-4 h-4 text-blue-600" />
							</div>
							<div className="flex flex-col items-start">
								<span className="font-medium text-sm">Foto Lidah</span>
								<span className="text-xs text-muted-foreground group-hover:text-blue-500">
									Klik untuk melihat
								</span>
							</div>
						</a>
					</Button>
				)}
				{attachmentPaths?.map((p: string, idx: number) => {
					const href = p.startsWith("http")
						? p
						: `${import.meta.env.VITE_S3_URL}/${p}`;
					const label = p.split("/").pop() ?? `Lampiran ${String(idx + 1)}`;
					return (
						<Button
							key={p}
							variant="ghost"
							className="w-full justify-start h-auto py-2 px-3 text-sm font-normal border border-dashed hover:border-solid hover:bg-muted"
							asChild
						>
							<a href={href} target="_blank" rel="noopener noreferrer">
								<FileText className="w-4 h-4 mr-2 text-muted-foreground" />
								<span className="truncate">{label}</span>
							</a>
						</Button>
					);
				})}
			</CardContent>
		</Card>
	);
};
