import { Clock, MessageCircle, MessageSquare, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PremiumClassDetail, QnaThread } from "../../api/queries";
import { CreateAnswersDialog } from "./CreateAnswersDialog";
import { CreateQuestionForm } from "./CreateQuestionForm";

interface QnaThreadListProps {
	threads: QnaThread[];
	premiumClass?: PremiumClassDetail;
}

export function QnaThreadList({ threads, premiumClass }: QnaThreadListProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
	const [isAnswersOpen, setIsAnswersOpen] = useState(false);

	const filteredThreads = threads.filter((thread) =>
		thread.content.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const selectedThread = threads.find((t) => t.id === selectedThreadId) || null;

	const handleOpenAnswers = (thread: QnaThread) => {
		setSelectedThreadId(thread.id);
		setIsAnswersOpen(true);
	};

	if (threads.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
				<div className="bg-emerald-100 p-4 rounded-full mb-4">
					<MessageCircle className="w-8 h-8 text-emerald-600" />
				</div>
				<h3 className="text-slate-900 font-semibold text-lg mb-1">
					Belum ada diskusi
				</h3>
				<p className="text-slate-500 max-w-sm mx-auto mb-6">
					Jadilah yang pertama memulai diskusi di kelas ini. Tanyakan sesuatu
					atau bagikan pemikiranmu!
				</p>
				<Button
					className="bg-emerald-600 hover:bg-emerald-700 text-white"
					onClick={() => setIsCreateOpen(true)}
				>
					Mulai Diskusi Baru
				</Button>

				{premiumClass?.id && (
					<CreateQuestionForm
						open={isCreateOpen}
						onOpenChange={setIsCreateOpen}
						premiumClassId={premiumClass.id}
					/>
				)}
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50 p-4 rounded-xl border border-slate-100">
				<div className="relative w-full sm:w-72">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
					<Input
						placeholder="Cari diskusi..."
						className="pl-9 bg-white border-slate-200 focus-visible:ring-emerald-500"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<Button
					className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
					onClick={() => setIsCreateOpen(true)}
				>
					<MessageSquare className="w-4 h-4 mr-2" />
					Buat Pertanyaan
				</Button>
			</div>

			<div className="space-y-4">
				{filteredThreads.map((thread) => (
					<Card
						key={thread.id}
						onClick={() => handleOpenAnswers(thread)}
						className="group relative border border-slate-200 rounded-xl p-5 bg-white hover:border-emerald-200 hover:shadow-md transition-all duration-200 cursor-pointer"
						role="button"
						tabIndex={0}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								handleOpenAnswers(thread);
							}
						}}
					>
						<div className="flex items-start gap-4">
							<div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-500 font-bold flex-shrink-0 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors">
								{(thread.askerName || "U").charAt(0).toUpperCase()}
							</div>

							<div className="flex-1 min-w-0">
								<div className="flex items-center gap-2 mb-1.5">
									<span className="font-semibold text-slate-900 text-sm">
										{thread.askerName || "User"}
									</span>
									<span className="text-slate-300 text-xs">•</span>
									<span className="text-xs text-slate-500 flex items-center gap-1">
										<Clock className="w-3 h-3" />
										{new Date(thread.createdAt).toLocaleDateString("id-ID", {
											day: "numeric",
											month: "short",
											year: "numeric",
										})}
									</span>
								</div>

								<h4 className="font-semibold text-slate-800 text-base mb-2 line-clamp-2 group-hover:text-emerald-700 transition-colors">
									{thread.content}
								</h4>

								<p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">
									{thread.content}
								</p>

								<div className="flex items-center gap-4 border-t border-slate-50 pt-3 mt-2">
									<div
										className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
											thread.answers.length > 0
												? "bg-emerald-50 text-emerald-700"
												: "bg-slate-50 text-slate-500"
										}`}
									>
										<MessageCircle className="w-3.5 h-3.5" />
										{thread.answers.length} Balasan
									</div>
								</div>
							</div>
						</div>
					</Card>
				))}
				{filteredThreads.length === 0 && searchQuery && (
					<div className="text-center py-8 text-slate-500">
						Tidak ditemukan diskusi dengan kata kunci "{searchQuery}"
					</div>
				)}
			</div>

			{premiumClass?.id && (
				<CreateQuestionForm
					open={isCreateOpen}
					onOpenChange={setIsCreateOpen}
					premiumClassId={premiumClass.id}
				/>
			)}

			<CreateAnswersDialog
				open={isAnswersOpen}
				onOpenChange={setIsAnswersOpen}
				thread={selectedThread}
				premiumClassTitle={premiumClass?.title}
				premiumClassLevel={premiumClass?.level ?? undefined}
			/>
		</div>
	);
}
