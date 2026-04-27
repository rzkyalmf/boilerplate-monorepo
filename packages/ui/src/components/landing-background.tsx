import { cn } from "@nukilansalaf/ui/utils";
import type React from "react";

interface LandingBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
	children: React.ReactNode;
}

export const LandingBackground = ({
	children,
	className,
	...props
}: LandingBackgroundProps) => {
	return (
		<div
			className={cn(
				" min-h-screen bg-linear-to-b from-white via-emerald-50/40 to-white",
				className,
			)}
			{...props}
		>
			<section className=" relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
				<div className="animate-pulse absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.16),transparent_60%)]" />
				<div className="animate-pulse absolute -left-24 top-16 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl" />
				<div className="animate-pulse absolute -right-28 bottom-10 h-64 w-64 rounded-full bg-amber-100/60 blur-3xl" />
				{children}
			</section>
		</div>
	);
};
