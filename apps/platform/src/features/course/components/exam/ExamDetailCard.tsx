import { Badge } from "@ithbi/ui/badge";
import { Button } from "@ithbi/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ithbi/ui/card";
import { Link } from "@tanstack/react-router";
import { CheckCircle, FileText, ShieldCheck, Trophy, X } from "lucide-react";
import type { ExamDetail, ExamSubmission } from "@/features/course/api/queries";

interface ExamDetailCardProps {
	exam: ExamDetail;
	classSlug: string;
	submission: ExamSubmission | null;
}

export const ExamDetailCard = ({
	exam,
	classSlug,
	submission,
}: ExamDetailCardProps) => {
	const examNumber = (exam.chapterIndex ?? 0) + 1;

	return (
		<Card className="w-full max-w-xl text-center shadow-sm">
			<CardHeader className="space-y-3">
				<div className="flex items-center justify-center">
					<Badge variant="outline" className="text-sm font-medium">
						{`Ujian Ke-${String(examNumber)}`}
					</Badge>
				</div>
				<CardTitle className="text-2xl font-semibold text-gray-700">
					{exam.chapterTitle ?? "Ujian"}
				</CardTitle>
			</CardHeader>

			<CardContent className="space-y-5 text-sm text-gray-700">
				<div className="flex flex-wrap items-center justify-center gap-4">
					<div className="flex items-center gap-1">
						<FileText className="w-4 h-4 text-indigo-400" />
						<span>{exam.totalQuestions} Soal</span>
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
							<ShieldCheck className="w-4 h-4 text-green-600" />
							<span className="font-medium text-green-600">Tersedia</span>
						</div>
					)}
				</div>

				{submission ? (
					<Button className="w-full" variant="outline" disabled>
						Ujian Sudah Diselesaikan
					</Button>
				) : (
					<Button asChild className="w-full">
						<Link
							to="/exam/$classSlug/$chapterSlug/$index"
							params={{
								classSlug,
								chapterSlug: exam.chapterSlug ?? "",
								index: `ujian-ke-${String(examNumber)}`,
							}}
						>
							Mulai Ujian
						</Link>
					</Button>
				)}
			</CardContent>
		</Card>
	);
};
