import type {
	QnaAnswer,
	QnaThread,
} from "../../../../../generated/prisma/client.js";

export type CreateQnaThread = Omit<QnaThread, "id" | "createdAt" | "updatedAt">;

export type CreateQnaAnswer = Omit<QnaAnswer, "id" | "createdAt" | "updatedAt">;

export type UpdateQnaThread = Partial<
	Omit<
		QnaThread,
		"id" | "askerId" | "premiumClassId" | "createdAt" | "updatedAt"
	>
>;

export type UpdateQnaAnswer = Partial<
	Omit<QnaAnswer, "id" | "threadId" | "responderId" | "createdAt" | "updatedAt">
>;
