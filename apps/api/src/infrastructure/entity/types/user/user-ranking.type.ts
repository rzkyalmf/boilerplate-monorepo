export interface UserRanking {
	rank: number;
	user: {
		id: string;
		name: string;
		avatar?: string;
	};
	totalScore: number;
	totalExams: number;
	averageScore: number;
	lastSubmitDate: Date;
}
