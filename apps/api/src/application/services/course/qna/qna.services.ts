import crypto from "node:crypto";
import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IPremiumClass } from "../../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type { IQna } from "../../../../infrastructure/entity/interfaces/course/qna.interface.js";
import { StorageServices } from "../../../communications/storage/storage.services.js";
import { QnaThreadDTO } from "../../../dtos/course/qna-dto.js";
import "reflect-metadata";

@injectable()
export class QnaServices {
	constructor(
		@inject(TYPES.qnaRepo) private qnaRepo: IQna,
		@inject(TYPES.premiumClassRepo) private premiumClassRepo: IPremiumClass,
		@inject(StorageServices) private storageServices: StorageServices,
	) {}

	async createThread(args: {
		askerId: string;
		premiumClassId: string;
		content: string;
		attachments?: File | File[];
	}) {
		try {
			// Pastikan premium class ada
			const premiumClass = await this.premiumClassRepo.getOne(
				args.premiumClassId,
			);
			if (!premiumClass) throw new NotFoundError("Premium class not found");

			// Upload attachments (optional)
			const attachmentFiles = Array.isArray(args.attachments)
				? (args.attachments as File[])
				: args.attachments
					? [args.attachments as File]
					: [];

			const attachmentPaths: string[] = [];
			const folder = `qna/${args.premiumClassId}/${args.askerId}`;

			for (const f of attachmentFiles) {
				if (f?.name) {
					const safeName = f.name.replace(/\s+/g, "_");
					const uniqueKey = `${crypto.randomBytes(4).toString("hex")}-${safeName}`;
					await this.storageServices.uploadFile({
						key: uniqueKey,
						body: f,
						folder,
					});
					attachmentPaths.push(`${folder}/${uniqueKey}`);
				}
			}

			// Create thread
			const thread = await this.qnaRepo.createThread({
				content: args.content,
				askerId: args.askerId,
				premiumClassId: args.premiumClassId,
				isLocked: false,
				attachments: attachmentPaths,
			});

			return thread;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async createAnswer(args: {
		responderId: string;
		threadId: string;
		content: string;
		attachments?: File | File[];
	}) {
		try {
			// Validate thread exists and not locked
			const thread = await this.qnaRepo.getThreadById(args.threadId);
			if (!thread) throw new NotFoundError("QnA thread not found");
			if (thread.isLocked) throw new ValidationError("Thread is locked");

			// Upload attachments (optional)
			const attachmentFiles = Array.isArray(args.attachments)
				? (args.attachments as File[])
				: args.attachments
					? [args.attachments as File]
					: [];

			const attachmentPaths: string[] = [];
			const folder = `qna/${thread.premiumClassId}/${thread.id}/${args.responderId}`;

			for (const f of attachmentFiles) {
				if (f?.name) {
					const safeName = f.name.replace(/\s+/g, "_");
					const uniqueKey = `${crypto.randomBytes(4).toString("hex")}-${safeName}`;
					await this.storageServices.uploadFile({
						key: uniqueKey,
						body: f,
						folder,
					});
					attachmentPaths.push(`${folder}/${uniqueKey}`);
				}
			}

			const answer = await this.qnaRepo.createAnswer({
				answer: args.content,
				threadId: args.threadId,
				responderId: args.responderId,
				attachments: attachmentPaths,
			});

			return answer;
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof ValidationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async getAllByPremiumClassId(premiumClassId: string) {
		try {
			const threads = await this.qnaRepo.getAllByPremiumClassId(premiumClassId);
			return threads.map((t) => new QnaThreadDTO(t).forListWithAnswers());
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async updateThread(args: {
		id: string;
		userId: string;
		content?: string;
		attachments?: File | File[];
	}) {
		try {
			const thread = await this.qnaRepo.getThreadById(args.id);
			if (!thread) throw new NotFoundError("QnA thread not found");

			// Only original asker can update thread
			if (thread.askerId !== args.userId) {
				throw new ValidationError("You are not allowed to update this thread");
			}

			const attachmentFiles = Array.isArray(args.attachments)
				? (args.attachments as File[])
				: args.attachments
					? [args.attachments as File]
					: [];

			const attachmentPaths: string[] = [];
			if (attachmentFiles.length > 0) {
				const folder = `qna/${thread.premiumClassId}/${thread.askerId}`;
				for (const f of attachmentFiles) {
					if (f?.name) {
						const safeName = f.name.replace(/\s+/g, "_");
						const uniqueKey = `${crypto.randomBytes(4).toString("hex")}-${safeName}`;
						await this.storageServices.uploadFile({
							key: uniqueKey,
							body: f,
							folder,
						});
						attachmentPaths.push(`${folder}/${uniqueKey}`);
					}
				}
			}

			const data: Parameters<IQna["updateThread"]>[1] = {};
			if (typeof args.content === "string") data.content = args.content;
			if (attachmentFiles.length > 0) data.attachments = attachmentPaths;

			const updated = await this.qnaRepo.updateThread(args.id, data);
			return updated;
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof ValidationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async updateAnswer(args: {
		id: string;
		userRole: "ADMIN" | "USER" | "STUDENT";
		content?: string;
		attachments?: File | File[];
	}) {
		try {
			// Only admin can update an answer
			if (args.userRole !== "ADMIN") {
				throw new ValidationError("Only admin can update answers");
			}

			const answer = await this.qnaRepo.getAnswerById(args.id);
			if (!answer) throw new NotFoundError("QnA answer not found");

			const thread = await this.qnaRepo.getThreadById(answer.threadId);
			if (!thread) throw new NotFoundError("QnA thread not found");

			const attachmentFiles = Array.isArray(args.attachments)
				? (args.attachments as File[])
				: args.attachments
					? [args.attachments as File]
					: [];

			const attachmentPaths: string[] = [];
			if (attachmentFiles.length > 0) {
				const folder = `qna/${thread.premiumClassId}/${thread.id}/${answer.responderId}`;
				for (const f of attachmentFiles) {
					if (f?.name) {
						const safeName = f.name.replace(/\s+/g, "_");
						const uniqueKey = `${crypto.randomBytes(4).toString("hex")}-${safeName}`;
						await this.storageServices.uploadFile({
							key: uniqueKey,
							body: f,
							folder,
						});
						attachmentPaths.push(`${folder}/${uniqueKey}`);
					}
				}
			}

			const data: Parameters<IQna["updateAnswer"]>[1] = {};
			if (typeof args.content === "string") data.answer = args.content;
			if (attachmentFiles.length > 0) data.attachments = attachmentPaths;

			const updated = await this.qnaRepo.updateAnswer(args.id, data);
			return updated;
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof ValidationError
			) {
				throw error;
			}
			throw error;
		}
	}
}
