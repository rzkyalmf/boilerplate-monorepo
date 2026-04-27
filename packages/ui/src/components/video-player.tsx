import { Skeleton } from "@nukilansalaf/ui/skeleton";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface VideoPlayerProps {
	videoUrl: string;
	title: string;
	className?: string;
}

export const VideoPlayer = ({
	videoUrl,
	title,
	className,
}: VideoPlayerProps) => {
	const [isLoaded, setIsLoaded] = useState(false);
	const normalizedUrl = normalizeVideoUrl(videoUrl);

	if (!normalizedUrl) {
		return (
			<div
				className={`home-dashboard-video-thumbnail bg-slate-100 flex items-center justify-center text-slate-400 ${className ?? ""}`}
			>
				<div className="text-center">
					<p className="font-medium">Video sedang dalam perbaikan.</p>
				</div>
			</div>
		);
	}

	return (
		<div
			className={`home-dashboard-video-thumbnail bg-black ${className ?? ""}`}
		>
			{!isLoaded ? (
				<>
					<Skeleton className="absolute inset-0 w-full h-full rounded-lg z-0" />
					<div className="absolute inset-0 flex items-center justify-center z-10">
						<Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
					</div>
				</>
			) : null}

			<iframe
				src={normalizedUrl}
				title={title}
				className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
					isLoaded ? "opacity-100" : "opacity-0"
				}`}
				allowFullScreen
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				onLoad={() => setIsLoaded(true)}
			/>
		</div>
	);
};

const normalizeVideoUrl = (rawUrl: string) => {
	if (!rawUrl) return "";
	const url = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
	try {
		const parsed = new URL(url);
		if (parsed.hostname.includes("youtube.com")) {
			if (parsed.pathname.startsWith("/embed/")) return url;
			const videoId = parsed.searchParams.get("v");
			if (videoId) {
				return `https://www.youtube.com/embed/${videoId}`;
			}
		}
		if (parsed.hostname === "youtu.be") {
			const videoId = parsed.pathname.replace("/", "");
			if (videoId) {
				return `https://www.youtube.com/embed/${videoId}`;
			}
		}
		return url;
	} catch {
		return rawUrl;
	}
};
