import { Badge } from "@ithbi/ui/badge";
import { Calendar } from "lucide-react";
import type { MizajResultSummary } from "@/features/mizaj-scanner/api/queries";

const censorName = (name: string) => {
	if (!name) return "";
	const parts = name.trim().split(" ");
	if (parts.length === 1) {
		return `${parts[0][0]}...`;
	}
	return `${parts[0]} ... ${parts[parts.length - 1]}`;
};

export const ResultHeader = ({ result }: { result: MizajResultSummary }) => {
	return (
		<div className="border-b pb-6">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
				<h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
					{censorName(result.patient.name)}
					<Badge variant="outline" className="text-sm font-normal px-2.5">
						{result.patient.age} Tahun
					</Badge>
				</h1>
				<div className="flex items-center gap-3 text-sm text-muted-foreground">
					<span className="flex items-center gap-1.5">
						<Calendar className="w-4 h-4" />
						{new Date(result.createdAt).toLocaleDateString("id-ID", {
							day: "numeric",
							month: "short",
							year: "numeric",
						})}
					</span>
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-xs text-muted-foreground">
				<span className="font-mono bg-muted px-2 py-0.5 rounded font-medium">
					ID: #{result.slug}
				</span>
				<span className="font-mono bg-muted px-2 py-0.5 rounded font-medium uppercase">
					Metode: {result.method}
				</span>
			</div>
		</div>
	);
};
