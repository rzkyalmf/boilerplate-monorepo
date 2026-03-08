import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Edit, MessageCircleMore } from "lucide-react";

interface DiagnosisHeaderProps {
	patient: {
		name: string;
		age: number;
		whatsapp?: string | null;
	};
	createdAt: string | Date;
	slug: string;
	method: string;
	mentorName: string;
	backHref: string;
	editHref?: string;
}

export const DiagnosisHeader = ({
	patient,
	createdAt,
	slug,
	method,
	mentorName,
	backHref,
	editHref,
}: DiagnosisHeaderProps) => {
	return (
		<div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center border-b pb-7">
			<div className="flex items-center gap-4">
				<div>
					<h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
						{patient.name}
						<Badge variant="outline" className="text-sm font-normal px-2.5">
							{patient.age} Tahun
						</Badge>
					</h1>
					<div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
						<span className="flex items-center gap-1.5">
							<Calendar className="w-4 h-4" />
							{new Date(createdAt).toLocaleDateString("id-ID", {
								day: "numeric",
								month: "long",
								year: "numeric",
							})}
						</span>
						<span>•</span>
						<span className="font-mono bg-muted px-2 py-0.5 rounded text-xs font-medium">
							#{slug}
						</span>
						<span>•</span>
						<span className="font-mono bg-muted px-2 py-0.5 rounded text-xs font-medium uppercase">
							Metode: {method}
						</span>
					</div>
				</div>
			</div>
			<div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center w-full md:w-auto">
				<div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
					{editHref ? (
						<Button
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							asChild
						>
							<Link to={editHref as never}>
								<Edit className="h-4 w-4 mr-2" />
								Edit Analisis
							</Link>
						</Button>
					) : null}
					<Button
						variant="outline"
						size="sm"
						className="w-full sm:w-auto"
						asChild
					>
						<a
							href={`https://wa.me/${patient.whatsapp || ""}?text=${encodeURIComponent(
								`Assalamualaikum, saya ${mentorName} ingin menindaklanjuti hasil diagnosis Analisa Mizaj Scanner Anda (ID: ${slug}). Mohon konfirmasi bimbingan memperbaiki Gaya hidup lanjutan yg bisa saya terapkan untuk lebih sehat.`,
							)}`}
							target="_blank"
							rel="noopener noreferrer"
						>
							<MessageCircleMore className="h-4 w-4 mr-2" />
							WA
						</a>
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="w-full sm:w-auto col-span-2"
						asChild
					>
						<Link to={backHref as never}>
							<ArrowLeft className="h-4 w-4 mr-2" />
							Kembali
						</Link>
					</Button>
				</div>
			</div>
		</div>
	);
};
