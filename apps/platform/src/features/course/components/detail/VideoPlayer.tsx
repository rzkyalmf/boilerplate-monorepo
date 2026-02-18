import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface VideoPlayerProps {
	videoId: string;
	title: string;
	className?: string;
}

export const VideoPlayer = ({
	videoId,
	title,
	className = "",
}: VideoPlayerProps) => {
	const [isLoaded, setIsLoaded] = useState(false);

	if (!videoId) {
		return (
			<div
				className={`aspect-video w-full bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center text-slate-400 ${className}`}
			>
				<div className="text-center">
					<p className="font-medium">Video tidak tersedia</p>
				</div>
			</div>
		);
	}

	// Determine if videoId is a full URL or just an ID
	const isUrl = videoId.startsWith("http") || videoId.startsWith("//");
	const embedSrc = isUrl ? videoId : `https://www.youtube.com/embed/${videoId}`;

	return (
		<div
			className={`relative aspect-video w-full bg-black rounded-xl overflow-hidden ${className}`}
		>
			{!isLoaded && (
				<>
					<Skeleton className="absolute inset-0 w-full h-full rounded-xl z-0" />
					<div className="absolute inset-0 flex items-center justify-center z-10">
						<Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
					</div>
				</>
			)}

			<iframe
				src={embedSrc}
				title={title}
				className={`w-full h-full transition-opacity duration-300 ${
					isLoaded ? "opacity-100" : "opacity-0"
				}`}
				allowFullScreen
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				onLoad={() => setIsLoaded(true)}
			/>
		</div>
	);
};
