export interface CreateExamSubmission {
	userId: string;
	examId: string;
	score: number;
	totalQuestions: number;
	correctAnswers: number;
	answers: CreateExamAnswer[];
}

export interface CreateExamAnswer {
	questionId: string;
	choiceId: string;
	isCorrect: boolean;
}

export interface UpdateExamSubmission {
	score?: number;
	totalQuestions?: number;
	correctAnswers?: number;
}
