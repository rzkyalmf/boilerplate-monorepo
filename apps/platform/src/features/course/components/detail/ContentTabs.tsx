import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ContentTabsProps {
	children: {
		label: string;
		content: ReactNode;
	}[];
}

export function ContentTabs({ children }: ContentTabsProps) {
	if (!children.length) return null;

	return (
		<Tabs defaultValue={children[0].label} className="w-full">
			<TabsList className="w-full justify-start rounded-none border-b border-slate-200 bg-transparent p-0 mb-6 h-auto overflow-x-auto">
				{children.map((tab) => (
					<TabsTrigger
						key={tab.label}
						value={tab.label}
						className={cn(
							"rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-slate-500 shadow-none transition-colors hover:text-slate-700 hover:border-slate-300 data-[state=active]:border-emerald-500 data-[state=active]:text-emerald-600 data-[state=active]:shadow-none data-[state=active]:bg-transparent",
						)}
					>
						{tab.label}
					</TabsTrigger>
				))}
			</TabsList>
			{children.map((tab) => (
				<TabsContent key={tab.label} value={tab.label} className="mt-0">
					{tab.content}
				</TabsContent>
			))}
		</Tabs>
	);
}
