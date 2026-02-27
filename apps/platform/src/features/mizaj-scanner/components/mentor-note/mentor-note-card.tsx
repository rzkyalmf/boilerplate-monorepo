import { MessageSquarePlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MentorNoteForm } from "./mentor-note-form";
import { MentorNoteList } from "./mentor-note-list";

interface MentorNoteCardProps {
	slug: string;
}

export function MentorNoteCard({ slug }: MentorNoteCardProps) {
	return (
		<Card className="border-none shadow-sm ring-1 ring-border">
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
						<MentorNoteList slug={slug} />
					</TabsContent>
					<TabsContent value="add">
						<div className="border rounded-lg p-4">
							<MentorNoteForm slug={slug} />
						</div>
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}
