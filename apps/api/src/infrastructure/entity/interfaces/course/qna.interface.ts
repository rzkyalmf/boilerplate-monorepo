import type {
	QnaAnswer,
	QnaThread,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateQnaAnswer,
	CreateQnaThread,
	UpdateQnaAnswer,
	UpdateQnaThread,
} from "../../types/course/qna.type.js";

export interface IQna {
	createThread: (data: CreateQnaThread) => Promise<QnaThread>;
	createAnswer: (data: CreateQnaAnswer) => Promise<QnaAnswer>;
	getThreadById: (id: string) => Promise<QnaThread | null>;
	getAllByPremiumClassId: (
		premiumClassId: string,
	) => Promise<(QnaThread & { answers: QnaAnswer[] })[]>;
	updateThread: (id: string, data: UpdateQnaThread) => Promise<QnaThread>;
	updateAnswer: (id: string, data: UpdateQnaAnswer) => Promise<QnaAnswer>;
	getAnswerById: (id: string) => Promise<QnaAnswer | null>;
}
