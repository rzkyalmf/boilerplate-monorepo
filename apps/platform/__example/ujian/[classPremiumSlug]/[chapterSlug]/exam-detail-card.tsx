"use client";

import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import {
	CheckCircle,
	FileText,
	Lock,
	ShieldCheck,
	Trophy,
	X,
} from "lucide-react";
import { SmartLink } from "@/components/loading/smart-link";
import type { Exam, ExamSubmission } from "@/types/models/exam";

interface ExamDetailCardProps {
	data: Exam;
	premiumClassSlug: string;
	submission: ExamSubmission | null;
}

export const ExamDetailCard = ({
	data,
	premiumClassSlug,
	submission,
}: ExamDetailCardProps) => {
	return (
		<Card className="w-[480px] mx-auto text-center hover:shadow-md transition-all duration-300">
			<CardHeader>
				<div className="flex items-center justify-center gap-2 text-gray-600">
					<Badge variant="outline" className="text-sm font-medium">
						{`Ujian Ke-${String(data.chapterIndex + 1)}`}
					</Badge>
				</div>

				<CardTitle className="text-2xl font-semibold text-gray-600">
					{data.chapterTitle}
				</CardTitle>
			</CardHeader>

			<CardContent className="space-y-4 text-sm text-gray-700 px-6 py-4">
				<div className="flex items-center justify-center gap-6">
					<div className="flex items-center gap-1">
						<FileText className="w-4 h-4 text-indigo-400" />
						<span>{data.totalQuestions} Soal</span>
					</div>

					{submission ? (
						<>
							<div className="flex items-center gap-1">
								<Trophy className="w-4 h-4 text-yellow-500" />
								<span className="font-medium">{submission.score}</span>
							</div>

							<div className="flex items-center gap-1">
								<CheckCircle className="w-4 h-4 text-green-600" />
								<span className="font-medium text-green-600">
									{submission.correctAnswers}
								</span>
							</div>

							<div className="flex items-center gap-1">
								<X className="w-4 h-4 text-red-500" />
								<span className="font-medium text-red-500">
									{submission.totalQuestions - submission.correctAnswers}
								</span>
							</div>
						</>
					) : (
						<div className="flex items-center gap-1">
							<ShieldCheck
								className={`w-4 h-4 ${
									data.isLocked ? "text-red-500" : "text-green-600"
								}`}
							/>
							<span
								className={`font-medium ${
									data.isLocked ? "text-red-500" : "text-green-600"
								}`}
							>
								{data.isLocked ? "Terkunci" : "Tersedia"}
							</span>
						</div>
					)}
				</div>

				{data.isLocked ? (
					<div className="mt-4 border p-2 w-full font-medium rounded-lg bg-gray-200 text-gray-600 text-center cursor-not-allowed flex items-center justify-center gap-2">
						<Lock className="w-4 h-4" />
						Ujian Telah Selesai
					</div>
				) : submission ? (
					<Button className="w-full" disabled variant="outline">
						Ujian Sudah Diselesaikan
					</Button>
				) : (
					<SmartLink
						className="block"
						href={`/ujian/${premiumClassSlug}/${
							data.chapterSlug
						}/ujian-ke-${String(data.chapterIndex + 1)}`}
					>
						<Button className="w-full">Mulai Ujian →</Button>
					</SmartLink>
				)}
			</CardContent>
		</Card>
	);
};
