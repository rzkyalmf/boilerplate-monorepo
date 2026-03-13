import type { LucideIcon } from "lucide-react";
import type { ElementType, ReactNode } from "react";

interface InfoItemProps {
	label: string;
	value: ReactNode;
	icon?: LucideIcon | ElementType;
}

export const InfoItem = ({ label, value, icon: Icon }: InfoItemProps) => (
	<div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50">
		{Icon && (
			<div className="mt-0.5 p-1.5 bg-primary/10 rounded-md text-primary">
				<Icon className="w-4 h-4" />
			</div>
		)}
		<div className="flex flex-col space-y-1 flex-1">
			<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
				{label}
			</span>
			<span className="text-sm font-semibold text-foreground wrap-break-word">
				{value}
			</span>
		</div>
	</div>
);
