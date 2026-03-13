import { Badge } from "@ithbi/ui/badge";
import { Button, buttonVariants } from "@ithbi/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@ithbi/ui/card";
import { cn } from "@ithbi/ui/utils";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock, Loader, Lock } from "lucide-react";
import type { ClassAccessData } from "../api/queries";

type ClassItem = ClassAccessData[number];

interface PremiumClassCardProps {
	data: ClassItem;
	href: string;
}

export function PremiumClassCard({ data, href }: PremiumClassCardProps) {
	const isBanned = data.onBanned;

	return (
		<Card className="flex flex-col h-full overflow-hidden border border-slate-200 shadow-sm transition-all hover:shadow-md hover:border-emerald-200 bg-white group">
			<CardHeader className="p-0">
				<div className="h-32 w-full bg-gray-50 relative p-6 flex flex-col justify-between group-hover:from-emerald-100 group-hover:to-teal-200 transition-colors">
					<div className="flex justify-between items-start">
						<Badge
							variant="secondary"
							className="bg-white/80 text-emerald-800 backdrop-blur-sm border-emerald-100 font-medium"
						>
							{data.batchName}
						</Badge>
						{isBanned && (
							<Badge variant="destructive" className="font-medium text-white">
								<Lock className="w-3 h-3 mr-1" />
								Terkunci
							</Badge>
						)}
					</div>
					<div className="flex items-center text-emerald-700/80 text-xs font-medium">
						<BookOpen className="w-4 h-4 mr-1.5" />
						<span>Kelas Premium</span>
					</div>
				</div>
			</CardHeader>

			<CardContent className="flex-1 p-6 pt-5">
				<h3 className="font-semibold text-lg text-slate-800 leading-tight mb-2 line-clamp-2 group-hover:text-emerald-700 transition-colors">
					{data.title}
				</h3>

				{data.level && (
					<p className="text-sm text-slate-500 mb-4 font-medium flex items-center">
						Level: <span className="text-slate-700 ml-1">{data.level}</span>
					</p>
				)}

				<div className="flex items-center gap-4 text-xs text-slate-500 mt-auto">
					<div className="flex items-center">
						<BookOpen className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
						<span>{data.totalLessons} Pelajaran</span>
					</div>
					<div className="flex items-center">
						<Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
						<span>{Math.round((data.totalDuration ?? 0) / 60)} Jam</span>
					</div>
				</div>
			</CardContent>

			<CardFooter className="p-6 pt-0 mt-auto">
				{isBanned ? (
					<Button
						variant="outline"
						className="w-full bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed hover:bg-slate-50"
						disabled
					>
						Akses Nonaktif
					</Button>
				) : (
					<Link
						to={href}
						className={cn(
							buttonVariants({ variant: "default" }),
							"w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm group-hover:shadow-emerald-200 transition-all flex items-center justify-center",
						)}
					>
						Mulai Belajar
						<ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
					</Link>
				)}
			</CardFooter>

			{isBanned && (
				<p className="text-sm mx-auto text-slate-500 mb-4 font-medium flex items-center">
					<Loader className="w-4 h-4 mr-1.5 animate-spin " />
					Admin sedang memeriksa akses ini
				</p>
			)}
		</Card>
	);
}
