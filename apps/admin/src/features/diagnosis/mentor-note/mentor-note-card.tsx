import { MentorNoteCard as SharedMentorNoteCard } from "@ithbi/diagnosis-ui";
import {
	useCreateMentorNote,
	useDeleteMentorNote,
	useUpdateMentorNote,
} from "@/features/diagnosis/api/mutations";
import { useMentorNotes } from "@/features/diagnosis/api/queries";

interface MentorNoteCardProps {
	slug: string;
}

export function MentorNoteCard({ slug }: MentorNoteCardProps) {
	const { data: notes, isLoading } = useMentorNotes(slug);
	const { mutate: createNote, isPending: isCreating } = useCreateMentorNote();
	const { mutate: updateNote, isPending: isUpdating } = useUpdateMentorNote();
	const { mutate: deleteNote, isPending: isDeleting } = useDeleteMentorNote();

	const getAssetUrl = (path: string) =>
		path.startsWith("http") ? path : `${import.meta.env.VITE_S3_URL}/${path}`;

	return (
		<SharedMentorNoteCard
			notes={notes}
			isLoading={isLoading}
			isCreating={isCreating}
			isUpdating={isUpdating}
			isDeleting={isDeleting}
			onCreate={(input) =>
				new Promise<void>((resolve, reject) => {
					createNote(
						{ slug, ...input },
						{
							onSuccess: () => resolve(),
							onError: (error) => reject(error),
						},
					);
				})
			}
			onUpdate={(input) =>
				new Promise<void>((resolve, reject) => {
					updateNote(
						{ slug, ...input },
						{
							onSuccess: () => resolve(),
							onError: (error) => reject(error),
						},
					);
				})
			}
			onDelete={(noteId) => deleteNote({ slug, noteId })}
			getAssetUrl={getAssetUrl}
		/>
	);
}
