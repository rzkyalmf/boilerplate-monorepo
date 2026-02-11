export type CreateDiagnosisAnswer = {
	valueBasedDiagnosisId?: string;
	diagnosisId?: string;
	questionId: string;
	choiceId: string;
};

export type Answer = {
	questionId: string;
	choiceId: string;
	choiceText?: string | null;
};
