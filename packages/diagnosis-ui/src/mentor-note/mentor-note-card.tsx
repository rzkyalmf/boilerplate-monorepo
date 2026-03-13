import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ithbi/ui/tabs";
import { MessageSquarePlus } from "lucide-react";
import { MentorNoteForm } from "./mentor-note-form";
import { MentorNoteList } from "./mentor-note-list";
import type {
	MentorNoteCreateInput,
	MentorNoteRecord,
	MentorNoteUpdateInput,
} from "./types";

interface MentorNoteCardProps {
	notes?: MentorNoteRecord[];
	isLoading?: boolean;
	isDeleting?: boolean;
	isUpdating?: boolean;
	isCreating?: boolean;
	onDelete: (noteId: string) => void;
	onUpdate: (input: MentorNoteUpdateInput) => Promise<void> | void;
	onCreate: (input: MentorNoteCreateInput) => Promise<void> | void;
	getAssetUrl?: (path: string) => string;
}

export function MentorNoteCard({
	notes,
	isLoading,
	isDeleting,
	isUpdating,
	isCreating,
	onDelete,
	onUpdate,
	onCreate,
	getAssetUrl,
}: MentorNoteCardProps) {
	return (
		<Card className="border border-border/50 shadow-sm">
			<CardHeader className="bg-muted/10 pb-4 border-b">
				<CardTitle className="text-base flex items-center gap-2">
					<MessageSquarePlus className="w-4 h-4 text-primary" />
					Catatan Progres
				</CardTitle>
			</CardHeader>
			<CardContent className="p-4">
				<Tabs defaultValue="list" className="w-full">
					<TabsList className="grid w-full grid-cols-2 mb-4">
						<TabsTrigger value="list">Riwayat</TabsTrigger>
						<TabsTrigger value="add">Tambah Baru</TabsTrigger>
					</TabsList>
					<TabsContent value="list" className="space-y-4">
						<MentorNoteList
							notes={notes}
							isLoading={isLoading}
							isDeleting={isDeleting}
							isUpdating={isUpdating}
							onDelete={onDelete}
							onUpdate={onUpdate}
							getAssetUrl={getAssetUrl}
						/>
					</TabsContent>
					<TabsContent value="add">
						<div className="border rounded-lg p-4">
							<MentorNoteForm isPending={isCreating} onCreate={onCreate} />
						</div>
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}
