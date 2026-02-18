import { Button } from "@/components/ui/button";
import { useToggleLessonWatched } from "@/features/course/api/mutations";

interface IsWatchedButtonProps {
	lessonId: string;
	isWatched: boolean;
}

export const IsWatchedButton = ({
	lessonId,
	isWatched,
}: IsWatchedButtonProps) => {
	const { mutate, isPending } = useToggleLessonWatched();

	const handleToggle = () => {
		mutate({ lessonId });
	};

	return (
		<Button
			onClick={handleToggle}
			disabled={isPending}
			variant={isWatched ? "outline" : "default"}
			className={isWatched ? "text-gray-400" : ""}
		>
			{isWatched ? "Batal Selesai" : "Tandai Selesai"}
		</Button>
	);
};
