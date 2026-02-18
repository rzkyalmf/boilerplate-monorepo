import { useState } from "react";
import { toast } from "react-hot-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TextWithNewlineSpacing } from "@/components/ui/text-with-newline-spacing";
import { Textarea } from "@/components/ui/textarea";
import { useMe } from "@/features/auth/api/queries";
import { useCreateQnaAnswer } from "@/features/course/api/mutations";
import type { QnaThread } from "@/features/course/api/queries";
import { formatRelativeOrAbsolute } from "@/utils/date";

type QnaAnswer = QnaThread["answers"][number];

interface CreateAnswersDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	thread: QnaThread | null;
	premiumClassTitle?: string;
	premiumClassLevel?: string;
}

export const CreateAnswersDialog = ({
	open,
	onOpenChange,
	thread,
	premiumClassTitle,
	premiumClassLevel,
}: CreateAnswersDialogProps) => {
	const { data: auth } = useMe();
	const isAdmin = (auth?.data?.role ?? "").toLowerCase() === "admin";

	const [answerText, setAnswerText] = useState("");
	const { mutate: createAnswer, isPending } = useCreateQnaAnswer();

	const answers: QnaAnswer[] = thread?.answers ?? [];

	const handleClose = () => {
		onOpenChange(false);
		setAnswerText("");
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!isAdmin) {
			toast.error("Akses terbatas: hanya admin yang dapat membalas.");
			return;
		}
		if (answers.length > 0) {
			toast.error("Pertanyaan ini sudah memiliki balasan.");
			return;
		}
		if (!thread) return;

		// Get file input for attachments
		const form = e.target as HTMLFormElement;
		const fileInput = form.querySelector(
			'input[name="files"]',
		) as HTMLInputElement;
		const files = fileInput?.files;

		createAnswer(
			{
				threadId: thread.id,
				content: answerText,
				files: files,
			},
			{
				onSuccess: () => {
					setAnswerText("");
					if (fileInput) fileInput.value = "";
					// onOpenChange(false); // Optional: close dialog on success
				},
			},
		);
	};

	const askerName = thread?.askerName ?? "Pengguna";
	const askerInitial = (thread?.askerName ?? "U").charAt(0).toUpperCase();
	const createdAt = thread?.createdAt
		? formatRelativeOrAbsolute(new Date(thread.createdAt), 23)
		: "";

	const AttachmentLink = ({ url }: { url: string }) => {
		const base = import.meta.env.VITE_S3_URL;
		const p = url;
		const href = p.startsWith("http") ? p : base ? `${base}/${p}` : p;
		const fileName = p.split("/").pop() ?? "Lampiran";
		const label =
			fileName.length > 24
				? `${fileName.slice(0, 12)}...${fileName.slice(-8)}`
				: fileName;

		return (
			<a
				href={href}
				target="_blank"
				rel="noopener noreferrer"
				className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-md border bg-gray-50 text-gray-600 hover:bg-emerald-50 hover:border-emerald-200"
				title={fileName}
			>
				<span className="inline-block w-3.5 h-3.5 text-gray-400">📎</span>
				<span className="truncate max-w-[180px]">{label}</span>
			</a>
		);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(isOpen) => (isOpen ? onOpenChange(true) : handleClose())}
		>
			<DialogContent className="max-h-[75vh] p-10 overflow-y-auto space-y-3 sm:max-w-2xl">
				<DialogHeader className="space-y-3 text-left">
					<DialogTitle className="leading-snug">
						{`QnA: ${premiumClassTitle ?? ""} - ${premiumClassLevel ?? ""}`}
					</DialogTitle>
					<hr className="w-1/2" />
				</DialogHeader>

				{thread ? (
					<div className="space-y-6">
						{/* Question Section */}
						<div className="text-sm text-gray-600">
							<div className="flex items-start gap-3">
								<Avatar className="w-10 h-10">
									<AvatarImage src="" alt={askerName} />
									<AvatarFallback className="bg-emerald-500 text-white font-semibold">
										{askerInitial}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1">
									<div className="font-medium">{askerName}</div>
									{createdAt ? (
										<div className="text-xs text-gray-500">{createdAt}</div>
									) : null}
								</div>
							</div>

							<div className="mt-2 whitespace-pre-line break-words leading-[1.6]">
								<TextWithNewlineSpacing
									text={thread.content || "(kosong)"}
									maxLength={200}
								/>
							</div>

							{/* Attachments */}
							{thread.attachments && thread.attachments.length > 0 && (
								<div className="mt-3 flex flex-wrap gap-2">
									{thread.attachments.map((url) => (
										<AttachmentLink key={url} url={url} />
									))}
								</div>
							)}
						</div>

						<hr />

						{/* Answers List */}
						<div className="space-y-4">
							<h4 className="text-sm font-semibold text-gray-700">Jawaban</h4>
							{answers.length === 0 ? (
								<p className="text-sm text-gray-500 italic">
									Belum ada jawaban.
								</p>
							) : (
								answers.map((ans) => {
									const responderName = ans.responderName ?? "Admin";
									const responderInitial = responderName
										.charAt(0)
										.toUpperCase();
									const ansTime = ans.createdAt
										? formatRelativeOrAbsolute(new Date(ans.createdAt))
										: "";

									return (
										<div key={ans.id} className="flex items-start gap-3">
											<Avatar className="w-8 h-8">
												<AvatarFallback className="bg-blue-600 text-white text-xs">
													{responderInitial}
												</AvatarFallback>
											</Avatar>
											<div className="flex-1 space-y-1">
												<div className="flex items-center justify-between">
													<span className="text-sm font-semibold text-gray-800">
														{responderName}
													</span>
													<span className="text-xs text-gray-400">
														{ansTime}
													</span>
												</div>
												<div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed bg-gray-50 p-3 rounded-md">
													{ans.content}
												</div>

												{ans.attachments && ans.attachments.length > 0 && (
													<div className="mt-2 flex flex-wrap gap-2">
														{ans.attachments.map((url) => (
															<AttachmentLink key={url} url={url} />
														))}
													</div>
												)}
											</div>
										</div>
									);
								})
							)}
						</div>

						{/* Answer Form (Admin Only) */}
						{isAdmin && answers.length === 0 && (
							<div className="pt-4 space-y-3">
								<h4 className="text-sm font-semibold text-gray-700">
									Balas Pertanyaan
								</h4>
								<form onSubmit={handleSubmit} className="space-y-3">
									<Textarea
										placeholder="Tulis jawaban Anda..."
										rows={4}
										value={answerText}
										onChange={(e) => setAnswerText(e.target.value)}
										required
									/>

									<div className="space-y-1">
										<Label htmlFor="files">Lampiran (opsional)</Label>
										<Input id="files" name="files" type="file" multiple />
										<p className="text-xs text-muted-foreground">
											Opsional: lampirkan materi atau catatan.
										</p>
									</div>

									<div className="flex justify-end">
										<Button type="submit" disabled={isPending}>
											{isPending ? "Mengirim..." : "Kirim Jawaban"}
										</Button>
									</div>
								</form>
							</div>
						)}

						{/* If admin and already answered, maybe show message or allow edit (edit not requested yet but good to have context) */}
						{isAdmin && answers.length > 0 && (
							<p className="text-xs text-gray-400 text-right">
								Anda sudah menjawab pertanyaan ini.
							</p>
						)}
					</div>
				) : (
					<div className="py-10 text-center text-gray-500">
						Thread tidak ditemukan.
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};
