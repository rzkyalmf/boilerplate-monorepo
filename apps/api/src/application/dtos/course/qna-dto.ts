import type {
	QnaAnswer,
	QnaThread,
} from "../../../../generated/prisma/client.js";

type ThreadWithRelations = QnaThread & {
	answers?: QnaAnswer[];
	asker?: {
		id: string;
		name: string;
		premiumClassAccess?: {
			batchPremiumClass: {
				batch: { id: string; batchName: string };
			};
		}[];
	};
	premiumClass?: {
		batchPremiumClass: {
			batch: { id: string; batchName: string };
		}[];
	};
};

export class QnaThreadDTO {
	private thread: ThreadWithRelations;

	constructor(thread: ThreadWithRelations) {
		this.thread = thread;
	}

	forDetail() {
		return {
			id: this.thread.id,
			content: this.thread.content,
			attachments: this.thread.attachments,
			isLocked: this.thread.isLocked,
			premiumClassId: this.thread.premiumClassId,
			askerId: this.thread.askerId,
			createdAt: this.thread.createdAt,
		};
	}

	forListWithAnswers() {
		return {
			id: this.thread.id,
			content: this.thread.content,
			attachments: this.thread.attachments,
			isLocked: this.thread.isLocked,
			premiumClassId: this.thread.premiumClassId,
			askerId: this.thread.askerId,
			askerName: this.thread.asker?.name ?? null,
			batchName:
				this.thread.asker?.premiumClassAccess?.[0]?.batchPremiumClass?.batch
					?.batchName ??
				this.thread.premiumClass?.batchPremiumClass?.[0]?.batch?.batchName ??
				null,
			createdAt: this.thread.createdAt,
			answers:
				this.thread.answers?.map((a) => new QnaAnswerDTO(a).forDetail()) ?? [],
		};
	}
}

export class QnaAnswerDTO {
	private answer: QnaAnswer & { responder?: { id: string; name: string } };

	constructor(
		answer: QnaAnswer & { responder?: { id: string; name: string } },
	) {
		this.answer = answer;
	}

	forDetail() {
		return {
			id: this.answer.id,
			content: this.answer.answer,
			attachments: this.answer.attachments,
			threadId: this.answer.threadId,
			responderId: this.answer.responderId,
			responderName: this.answer.responder?.name ?? null,
			createdAt: this.answer.createdAt,
		};
	}
}
