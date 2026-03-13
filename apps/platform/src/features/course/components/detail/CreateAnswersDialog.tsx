import { formatRelativeOrAbsolute } from "@ithbi/shared-utils";
import { Avatar, AvatarFallback, AvatarImage } from "@ithbi/ui/avatar";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@ithbi/ui/dialog";
import { TextWithNewlineSpacing } from "@ithbi/ui/text-with-newline-spacing";
import type { QnaThread } from "@/features/course/api/queries";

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
	const answers: QnaAnswer[] = thread?.answers ?? [];

	const handleClose = () => {
		onOpenChange(false);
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
				<span className="truncate max-w-45">{label}</span>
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

							<div className="mt-2 whitespace-pre-line wrap-break-word leading-[1.6]">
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
