import { Button } from "@ithbi/ui/button";
import { Textarea } from "@ithbi/ui/textarea";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, SendHorizonal } from "lucide-react";
import { useState } from "react";
import { useCreateQnaAnswer } from "@/features/courses/api/mutations";
import {
	type QnaThreadAdminItem,
	usePremiumClass,
	useQnaThreadsByClassId,
} from "@/features/courses/api/queries";
import { formatDate } from "@/utils/dates-format";

export const Route = createFileRoute(
	"/(dashboard)/_layout/courses/$classId/discussion/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { classId } = Route.useParams();
	const { data: premiumClass } = usePremiumClass(classId);
	const {
		data: threads = [],
		isLoading,
		isError,
		error,
	} = useQnaThreadsByClassId(classId);
	const { mutate: createAnswer, isPending } = useCreateQnaAnswer();
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [files, setFiles] = useState<Record<string, FileList | null>>({});
	const [fileKeys, setFileKeys] = useState<Record<string, number>>({});
	const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

	const title = premiumClass?.title ?? "Diskusi Kelas";
	const level = premiumClass?.level ?? "";

	const handleSubmit = (thread: QnaThreadAdminItem) => {
		const content = answers[thread.id] ?? "";
		if (!content.trim()) return;
		setActiveThreadId(thread.id);

		createAnswer(
			{
				threadId: thread.id,
				content,
				files: files[thread.id] ?? undefined,
			},
			{
				onSuccess: () => {
					setAnswers((prev) => ({ ...prev, [thread.id]: "" }));
					setFiles((prev) => ({ ...prev, [thread.id]: null }));
					setFileKeys((prev) => ({
						...prev,
						[thread.id]: (prev[thread.id] ?? 0) + 1,
					}));
				},
				onSettled: () => {
					setActiveThreadId(null);
				},
			},
		);
	};

	const resolveAttachmentHref = (path: string) => {
		const base = import.meta.env.VITE_S3_URL;
		if (path.startsWith("http")) return path;
		if (base) return `${base}/${path}`;
		return path;
	};

	const emptyState = (
		<div className="rounded-lg border border-dashed border-gray-200 bg-white p-8 text-center">
			<MessageCircle className="mx-auto h-10 w-10 text-gray-400" />
			<p className="mt-3 text-sm text-gray-500">Belum ada pertanyaan.</p>
		</div>
	);

	return (
		<div className="space-y-6">
			<header className="space-y-1">
				<h1 className="text-xl font-semibold text-gray-800">
					{title} {level ? `(${level})` : ""}
				</h1>
				<p className="text-sm text-gray-500">
					Kelola pertanyaan dan jawaban peserta kelas.
				</p>
			</header>

			<Button variant="outline" asChild>
				<Link to="/courses">Kembali</Link>
			</Button>

			{isLoading ? (
				<div className="rounded-lg border border-dashed border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
					Memuat diskusi...
				</div>
			) : isError ? (
				<div className="rounded-lg border border-dashed border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
					{error instanceof Error ? error.message : "Gagal memuat diskusi"}
				</div>
			) : threads.length === 0 ? (
				emptyState
			) : (
				<div className="space-y-5">
					{threads.map((thread) => {
						const createdAt = formatDate(new Date(thread.createdAt));
						const answerValue = answers[thread.id] ?? "";
						const isThreadPending = isPending && activeThreadId === thread.id;
						const fileKey = fileKeys[thread.id] ?? 0;

						return (
							<div
								key={thread.id}
								className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm space-y-4"
							>
								<div className="space-y-1">
									<div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
										<span className="font-medium text-gray-700">
											{thread.askerName ?? "User"}
										</span>
										<span>•</span>
										<span>{createdAt}</span>
										{thread.batchName && (
											<>
												<span>•</span>
												<span>{thread.batchName}</span>
											</>
										)}
									</div>
									<p className="text-sm font-semibold text-gray-800">
										{thread.content}
									</p>
								</div>

								{thread.attachments && thread.attachments.length > 0 && (
									<div className="flex flex-wrap gap-2">
										{thread.attachments.map((path) => (
											<a
												key={path}
												href={resolveAttachmentHref(path)}
												target="_blank"
												rel="noreferrer"
												className="text-xs text-emerald-700 border border-emerald-200 rounded-md px-2.5 py-1 hover:bg-emerald-50"
											>
												{path.split("/").pop() ?? "Lampiran"}
											</a>
										))}
									</div>
								)}

								<div className="space-y-3">
									<h4 className="text-sm font-semibold text-gray-700">
										Jawaban
									</h4>
									{thread.answers.length === 0 ? (
										<p className="text-sm text-gray-500">Belum ada jawaban.</p>
									) : (
										<div className="space-y-3">
											{thread.answers.map((answer) => (
												<div
													key={answer.id}
													className="rounded-md border border-gray-100 bg-gray-50 p-3"
												>
													<div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
														<span className="font-medium text-gray-700">
															{answer.responderName ?? "Admin"}
														</span>
														<span>•</span>
														<span>
															{formatDate(new Date(answer.createdAt))}
														</span>
													</div>
													<p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">
														{answer.content}
													</p>
													{answer.attachments &&
														answer.attachments.length > 0 && (
															<div className="mt-2 flex flex-wrap gap-2">
																{answer.attachments.map((path) => (
																	<a
																		key={path}
																		href={resolveAttachmentHref(path)}
																		target="_blank"
																		rel="noreferrer"
																		className="text-xs text-emerald-700 border border-emerald-200 rounded-md px-2.5 py-1 hover:bg-emerald-50"
																	>
																		{path.split("/").pop() ?? "Lampiran"}
																	</a>
																))}
															</div>
														)}
												</div>
											))}
										</div>
									)}
								</div>

								<div className="space-y-3 border-t border-gray-100 pt-4">
									<h4 className="text-sm font-semibold text-gray-700">
										Balas Pertanyaan
									</h4>
									<Textarea
										value={answerValue}
										onChange={(event) =>
											setAnswers((prev) => ({
												...prev,
												[thread.id]: event.target.value,
											}))
										}
										placeholder="Tulis jawaban admin..."
										rows={4}
									/>
									<input
										key={fileKey}
										type="file"
										name={`files-${thread.id}`}
										multiple
										onChange={(event) =>
											setFiles((prev) => ({
												...prev,
												[thread.id]: event.target.files,
											}))
										}
									/>
									<div className="flex justify-end">
										<Button
											type="button"
											disabled={!answerValue.trim() || isThreadPending}
											onClick={() => handleSubmit(thread)}
										>
											<SendHorizonal className="mr-2 h-4 w-4" />
											{isThreadPending ? "Mengirim..." : "Kirim Jawaban"}
										</Button>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
